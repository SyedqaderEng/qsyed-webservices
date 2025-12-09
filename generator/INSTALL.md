# 📦 Installation & Setup Guide

## Prerequisites

- Node.js 16+ 
- npm or yarn
- TypeScript knowledge (helpful but not required)

## Installation Steps

### Step 1: Navigate to Generator Directory

\`\`\`bash
cd generator
\`\`\`

### Step 2: Install Dependencies

\`\`\`bash
npm install
\`\`\`

This installs:
- \`csv-parser\` - For parsing CSV files
- \`typescript\` - TypeScript compiler
- \`ts-node\` - TypeScript execution
- \`@types/node\` - Node.js type definitions

### Step 3: Verify Installation

\`\`\`bash
# Check if ts-node is available
npx ts-node --version

# Check if the generator works
npm run generate -- --help
\`\`\`

You should see the generator help message.

### Step 4: Test with Sample File

\`\`\`bash
./run.sh sample-endpoints.csv
\`\`\`

If successful, you'll see:
- ✅ CSV parsed successfully
- ✅ Generated X files
- ✅ Output directory created

### Step 5: Verify Output

\`\`\`bash
ls -la output/
\`\`\`

You should see:
\`\`\`
output/
├── backend/
├── frontend/
└── docs/
\`\`\`

## Troubleshooting

### Issue: "ts-node: command not found"

**Solution:**
\`\`\`bash
npm install
# or
npm install -g ts-node
\`\`\`

### Issue: "Cannot find module 'csv-parser'"

**Solution:**
\`\`\`bash
npm install csv-parser
\`\`\`

### Issue: "Permission denied" when running run.sh

**Solution:**
\`\`\`bash
chmod +x run.sh
\`\`\`

### Issue: CSV parsing errors

**Solution:**
- Ensure JSON strings in CSV use double quotes
- Check that all required columns are present
- Run validation: \`npm run validate -- your-file.csv\`

## Configuration

### Default Configuration

The generator uses \`generator-config.json\` by default:

\`\`\`json
{
  "version": "1.0.0",
  "baseUrl": "http://localhost:3000/api",
  "outputDirectories": {
    "backend": {
      "routes": "./output/backend/routes",
      "controllers": "./output/backend/controllers",
      "types": "./output/backend/types"
    },
    "frontend": {
      "api": "./output/frontend/api",
      "types": "./output/frontend/types",
      "hooks": "./output/frontend/hooks"
    },
    "docs": "./output/docs"
  }
}
\`\`\`

### Custom Configuration

Create your own config file:

\`\`\`bash
cp generator-config.json my-config.json
# Edit my-config.json
npm run generate -- my-api.csv my-config.json
\`\`\`

## Updating

To update the generator:

\`\`\`bash
# Pull latest changes
git pull

# Reinstall dependencies
cd generator
npm install

# Test
./run.sh sample-endpoints.csv
\`\`\`

## Uninstallation

To remove the generator:

\`\`\`bash
# Just delete the directory
rm -rf generator/
\`\`\`

Your generated code in \`output/\` or elsewhere will not be affected.

## Dependencies

### Production Dependencies
- \`csv-parser\` - ^3.0.0

### Development Dependencies
- \`typescript\` - ^5.3.3
- \`ts-node\` - ^10.9.2
- \`@types/node\` - ^20.10.5

## System Requirements

- **Disk Space:** ~50MB for dependencies
- **Memory:** ~100MB during generation
- **OS:** Linux, macOS, Windows (with WSL)

## Next Steps

After installation:

1. ✅ Read [QUICKSTART.md](./QUICKSTART.md)
2. ✅ Try sample generation
3. ✅ Explore examples
4. ✅ Create your own CSV
5. ✅ Generate your API

---

**Installation complete! Ready to generate? 🚀**

\`\`\`bash
./run.sh sample-endpoints.csv
\`\`\`
