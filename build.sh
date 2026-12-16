#!/usr/bin/env bash
set -euo pipefail
mkdir -p upstream
if [ ! -f upstream/12th-chemistry/config.toml ]; then
  rm -rf upstream/12th-chemistry
  git clone --depth 1 --branch develop https://github.com/tnebooks/12th-chemistry.git upstream/12th-chemistry
fi
hugo --gc --minify
