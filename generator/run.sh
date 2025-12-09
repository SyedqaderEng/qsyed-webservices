#!/bin/bash

# Dynamic Template Generator Runner
# This script makes it easy to run the generator

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                                                            ║${NC}"
echo -e "${BLUE}║         🚀 Dynamic Template Generator v1.0.0              ║${NC}"
echo -e "${BLUE}║                                                            ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Check if ts-node is available
if ! command -v ts-node &> /dev/null; then
    echo -e "${YELLOW}⚠️  ts-node not found. Installing dependencies...${NC}"
    npm install
fi

# Get CSV file path
CSV_FILE="${1:-sample-endpoints.csv}"
CONFIG_FILE="${2:-generator-config.json}"

if [ ! -f "$CSV_FILE" ]; then
    echo -e "${YELLOW}❌ CSV file not found: $CSV_FILE${NC}"
    echo ""
    echo "Usage: ./run.sh <csv-file> [config-file]"
    echo ""
    echo "Example:"
    echo "  ./run.sh sample-endpoints.csv"
    echo "  ./run.sh my-endpoints.csv my-config.json"
    exit 1
fi

echo -e "${GREEN}📂 CSV File: $CSV_FILE${NC}"
echo -e "${GREEN}⚙️  Config: $CONFIG_FILE${NC}"
echo ""

# Run the generator
ts-node index.ts "$CSV_FILE" "$CONFIG_FILE"

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Generation completed successfully!${NC}"
    echo ""
    echo -e "${BLUE}📁 Output directory: ./output/${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Review the generated files"
    echo "  2. Copy backend files to your src/ directory"
    echo "  3. Copy frontend files to your frontend project"
    echo "  4. Customize and test!"
else
    echo ""
    echo -e "${YELLOW}❌ Generation failed. Check the errors above.${NC}"
    exit 1
fi
