# 🎯 Dynamic Template Generator - Integration Guide

## Overview

The `generator/` directory contains a powerful **Dynamic Template Generator** that can automatically create backend routes, frontend API clients, and comprehensive documentation from CSV files containing API endpoint definitions.

## What Problem Does It Solve?

When building APIs, you typically need to:
1. ✍️ Write backend routes manually
2. ✍️ Write controllers manually
3. ✍️ Write frontend API client manually
4. ✍️ Write TypeScript types manually
5. ✍️ Write API documentation manually
6. ✍️ Create Postman collections manually

**This generator automates ALL of these tasks from a single CSV file!**

## Quick Example

### Input: CSV File
```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
user,create_user,POST,/users,Create a new user,false,false,false,"{""name"": ""string"", ""email"": ""string""}","{""userId"": ""string""}",{}
```

### Output: Generated Code

**Backend Route:**
```typescript
// src/routes/user.routes.ts
router.post('/', userController.createUser);
```

**Backend Controller:**
```typescript
// src/controllers/user.controller.ts
export const createUser = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  // Your business logic here
  res.status(201).json({ success: true, data: { userId } });
});
```

**Frontend API Client:**
```typescript
// frontend/api/api-client.ts
async createUser(data: CreateUserRequest): Promise<CreateUserResponse> {
  return request('/users', { method: 'POST', body: data });
}
```

**React Hook:**
```typescript
// frontend/hooks/use-api.ts
export function useCreateUser() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // ... complete hook implementation
}
```

## Integration with Main Project

### Current Project Structure
```
/workspace/
├── src/                    # Main backend code
│   ├── routes/            # Existing routes
│   ├── controllers/       # Existing controllers
│   └── services/          # Business logic
├── generator/             # 🆕 Template generator
│   ├── index.ts          # Main generator
│   ├── examples/         # Example CSV files
│   └── output/           # Generated code (created when you run it)
└── package.json          # Main project dependencies
```

### How to Use with This Project

#### Step 1: Navigate to Generator
```bash
cd generator
npm install
```

#### Step 2: Create CSV for Your API
Create a CSV file based on your existing API endpoints or new ones you want to add.

**Example: Based on Your Existing API**
```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
upload,upload_single,POST,/upload,Upload a single file,false,true,false,"{""file"": ""File""}","{""fileId"": ""string"", ""filename"": ""string""}",{}
tools,process_tool,POST,/tools/:toolId/process,Process files with tool,false,false,false,"{""fileIds"": [""string""], ""settings"": {}}","{""jobId"": ""string""}",{}
jobs,get_job_status,GET,/jobs/:jobId,Get job status,false,false,false,{},"{""jobId"": ""string"", ""status"": ""string"", ""progress"": ""number""}",{}
```

#### Step 3: Generate Code
```bash
./run.sh your-api.csv
```

#### Step 4: Review Generated Code
```bash
ls -la output/
```

#### Step 5: Copy to Main Project
```bash
# Copy backend files
cp output/backend/routes/* ../src/routes/generated/
cp output/backend/controllers/* ../src/controllers/generated/

# Use in your Express app
# In src/server.ts:
# import generatedRoutes from './routes/generated';
# app.use('/api', generatedRoutes);
```

## Benefits for This Project

### 1. **Rapid Development**
Add 50+ new endpoints in minutes instead of hours

### 2. **Consistency**
All routes, controllers, and API clients follow the same pattern

### 3. **Type Safety**
Automatically generated TypeScript types ensure type safety across frontend and backend

### 4. **Documentation**
Instant OpenAPI spec and Postman collection for testing

### 5. **Less Boilerplate**
No more copy-pasting route and controller code

### 6. **Easy Maintenance**
Update CSV and regenerate when API changes

## Real-World Scenario

### Scenario: Adding 30 New Image Processing Tools

**Traditional Way:**
- Write 30 route files (1-2 hours)
- Write 30 controller methods (2-3 hours)
- Write 30 frontend API functions (1-2 hours)
- Write TypeScript types (1 hour)
- Update documentation (1 hour)
- Create Postman requests (1 hour)

**Total: 7-10 hours** 😰

**With Generator:**
1. Add 30 rows to CSV (15 minutes)
2. Run generator (1 minute)
3. Review and customize generated code (30 minutes)

**Total: 45 minutes** 🎉

## Use Cases for Your Project

### 1. Generate All PDF Tool Endpoints
Create a CSV with all 35 PDF tools and generate everything at once:
```csv
pdf,pdf_merge,POST,/tools/pdf-merge,...
pdf,pdf_split,POST,/tools/pdf-split,...
pdf,pdf_compress,POST,/tools/pdf-compress,...
... (32 more PDF tools)
```

### 2. Generate Word Tool Endpoints
```csv
word,word_to_pdf,POST,/tools/word-to-pdf,...
word,word_to_html,POST,/tools/word-to-html,...
... (23 more Word tools)
```

### 3. Generate Excel/CSV Tool Endpoints
```csv
excel,excel_to_csv,POST,/tools/excel-to-csv,...
excel,csv_to_excel,POST,/tools/csv-to-excel,...
... (28 more Excel tools)
```

### 4. Generate Complete Admin API
```csv
admin,get_all_users,GET,/admin/users,...
admin,get_statistics,GET,/admin/stats,...
admin,manage_tools,POST,/admin/tools,...
```

## Getting Started

### Quick Start (5 Minutes)

```bash
# 1. Go to generator directory
cd generator

# 2. Install dependencies
npm install

# 3. Run sample generator
./run.sh sample-endpoints.csv

# 4. Check the output
ls -la output/

# 5. Review generated files
cat output/backend/routes/index.ts
cat output/frontend/api/api-client.ts
```

### Read Documentation

1. **[generator/QUICKSTART.md](./generator/QUICKSTART.md)** - 5-minute tutorial
2. **[generator/USAGE_GUIDE.md](./generator/USAGE_GUIDE.md)** - Complete guide
3. **[generator/FEATURES.md](./generator/FEATURES.md)** - All features
4. **[generator/examples/](./generator/examples/)** - Ready-to-use templates

## Example: Generating Your Existing API

Based on your `api-endpoints.json`, here's how to create a CSV:

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
upload,upload_single,POST,/upload/single,Upload single file,false,true,false,"{""file"": ""File""}","{""fileId"": ""string"", ""filename"": ""string"", ""size"": ""number""}",{}
upload,upload_multiple,POST,/upload/multiple,Upload multiple files,false,true,true,"{""files"": ""File[]""}","{""files"": [{""fileId"": ""string""}]}",{}
preview,pdf_info,GET,/preview/pdf/:fileId/info,Get PDF information,false,false,false,{},"{""pageCount"": ""number"", ""title"": ""string""}",{}
tools,list_tools,GET,/tools,List all tools,false,false,false,{},"{""categories"": [{""category"": ""string"", ""tools"": []}]}",{}
tools,process_tool,POST,/tools/:toolId/process,Process with tool,false,false,false,"{""fileIds"": [""string""], ""settings"": {}}","{""jobId"": ""string"", ""status"": ""string""}",{}
jobs,get_job,GET,/jobs/:jobId,Get job status,false,false,false,{},"{""jobId"": ""string"", ""status"": ""string"", ""progress"": ""number""}",{}
download,download_file,GET,/download/:jobId,Download processed file,false,false,false,{},Binary file data,{}
```

Then run:
```bash
cd generator
./run.sh existing-api.csv
```

## Configuration

Edit `generator/generator-config.json`:

```json
{
  "baseUrl": "http://localhost:3000/api",
  "outputDirectories": {
    "backend": {
      "routes": "../src/routes/generated",
      "controllers": "../src/controllers/generated"
    }
  }
}
```

## FAQ

### Q: Will this replace my existing code?
**A:** No! The generator creates new files in `output/` directory. You control what to copy to your project.

### Q: Can I customize the generated code?
**A:** Yes! Edit the generator classes in `generators/` directory or customize after generation.

### Q: Does this work with my existing routes?
**A:** Yes! Generated routes can coexist with your existing routes.

### Q: What if I need to change something after generation?
**A:** You can either regenerate (if you update the CSV) or manually edit the generated files.

### Q: Can I generate only backend or only frontend?
**A:** Yes! Configure which parts to generate in `generator-config.json`.

## Support & Resources

- **Documentation:** `generator/README.md`
- **Quick Start:** `generator/QUICKSTART.md`
- **Examples:** `generator/examples/`
- **Validation:** `npm run validate -- your-file.csv`

## Next Steps

1. ✅ Explore the generator directory
2. ✅ Read the QUICKSTART guide
3. ✅ Try the sample generation
4. ✅ Create CSV for your existing API
5. ✅ Generate and review code
6. ✅ Integrate with your project

---

## Summary

The Dynamic Template Generator is a powerful tool that can:
- ⚡ **Save hours** of repetitive coding
- 🎯 **Ensure consistency** across your codebase
- 📚 **Generate documentation** automatically
- 🔒 **Provide type safety** throughout your stack
- 🚀 **Speed up development** dramatically

**Ready to try it?**
```bash
cd generator && ./run.sh sample-endpoints.csv
```

---

**Questions?** Check the documentation in `generator/` directory!
