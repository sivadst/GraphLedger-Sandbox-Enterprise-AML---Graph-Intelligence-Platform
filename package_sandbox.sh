#!/bin/bash
echo "Packaging GraphLedger Sandbox..."

# Ensure we don't pack node_modules, envs, or existing zips
zip -r graphledger-sandbox.zip . \
    -x "*/node_modules/*" \
    -x "*/.next/*" \
    -x "*/venv/*" \
    -x "*/__pycache__/*" \
    -x "*/.git/*" \
    -x "*/pytest_cache/*" \
    -x "*.zip"

echo "Packaging complete! graphledger-sandbox.zip created."
