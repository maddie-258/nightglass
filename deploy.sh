#!/bin/sh
# Builds Nightglass and publishes it to GitHub Pages (the gh-pages branch).
# Run after every change:  ./deploy.sh
set -e
cd "$(dirname "$0")"
python3 build.py
rm -rf _site && mkdir _site
cp -r index.html manifest.json sw.js icons fields.bin _site/
touch _site/.nojekyll
cd _site
git init -q -b gh-pages
git config user.name "$(git -C .. config user.name)"
git config user.email "$(git -C .. config user.email)"
git add -A
git commit -q -m "Publish Nightglass $(date -u +%Y-%m-%dT%H:%MZ)"
git -c http.postBuffer=157286400 -c credential.helper= -c "credential.helper=$(git -C .. config --get-all credential.https://github.com.helper | tail -1)" \
  push -q -f "$(git -C .. remote get-url origin)" gh-pages
cd .. && rm -rf _site
echo "Published to GitHub Pages."
