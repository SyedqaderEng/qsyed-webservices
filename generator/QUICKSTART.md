# ⚡ Quick Start - Dynamic Template Generator

Get up and running in 5 minutes!

## 🎯 What You'll Build

By the end of this guide, you'll have:
- ✅ A complete backend API with Express routes and controllers
- ✅ A type-safe frontend API client
- ✅ React hooks for every endpoint
- ✅ Complete API documentation
- ✅ Postman collection for testing

## 📋 Prerequisites

- Node.js 16+ installed
- Basic knowledge of TypeScript
- A code editor

## 🚀 Step-by-Step Guide

### Step 1: Navigate to Generator Directory

```bash
cd generator
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs:
- `csv-parser` - For parsing CSV files
- `typescript` - TypeScript compiler
- `ts-node` - TypeScript execution

### Step 3: Review Sample CSV

Open `sample-endpoints.csv` to see the format. Each row defines one API endpoint:

```csv
category,endpoint_name,method,path,description,...
upload,upload_single,POST,/upload,Upload a single file,...
pdf,pdf_merge,POST,/tools/pdf-merge,Merge multiple PDF files,...
```

### Step 4: Run the Generator

**Option A: Use the run script (easiest)**
```bash
./run.sh sample-endpoints.csv
```

**Option B: Use npm**
```bash
npm run generate -- sample-endpoints.csv
```

### Step 5: Check the Output

```bash
ls -la output/
```

You should see:
```
output/
├── backend/      # Backend routes, controllers, types
├── frontend/     # API client, hooks, types
└── docs/         # Documentation, OpenAPI spec, Postman
```

### Step 6: Explore Generated Files

**Backend Route:**
```typescript
// output/backend/routes/upload.routes.ts
import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';

const router = Router();

router.post('/', uploadController.uploadSingle);
router.post('/multiple', uploadController.uploadMultiple);

export default router;
```

**Frontend API Client:**
```typescript
// output/frontend/api/api-client.ts
export class ApiClient {
  async uploadSingle(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    return request('/upload', { method: 'POST', body: formData });
  }
}
```

**React Hook:**
```typescript
// output/frontend/hooks/use-api.ts
export function useUploadSingle() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);

  const execute = useCallback(async (file: File) => {
    setLoading(true);
    try {
      const result = await apiClient.uploadSingle(file);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { execute, loading, error, data };
}
```

### Step 7: Use in Your Project

**Backend:**
```bash
# Copy generated files to your project
cp -r output/backend/* ../src/
```

```typescript
// In your Express app
import generatedRoutes from './routes';

app.use('/api', generatedRoutes);
```

**Frontend:**
```bash
# Copy to your React project
cp -r output/frontend/* ./src/api/
```

```tsx
// In your React component
import { useUploadSingle } from './api/hooks/use-api';

function FileUpload() {
  const { execute, loading } = useUploadSingle();
  
  const handleUpload = async (file: File) => {
    await execute(file);
  };
  
  return (
    <input 
      type="file" 
      onChange={(e) => handleUpload(e.target.files[0])}
      disabled={loading}
    />
  );
}
```

## 🎨 Customize Your API

### Create Your Own CSV

Create `my-api.csv`:

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
user,register,POST,/auth/register,Register new user,false,false,false,"{""email"": ""string"", ""password"": ""string""}","{""userId"": ""string"", ""token"": ""string""}",{}
user,login,POST,/auth/login,User login,false,false,false,"{""email"": ""string"", ""password"": ""string""}","{""token"": ""string""}",{}
user,get_profile,GET,/users/me,Get user profile,true,false,false,{},"{""id"": ""string"", ""email"": ""string""}",{}
```

### Validate Your CSV

```bash
npm run validate -- my-api.csv
```

This checks for:
- ✅ Required columns
- ✅ Valid HTTP methods
- ✅ JSON structure
- ✅ Missing fields
- ⚠️ Warnings for best practices

### Generate Your API

```bash
./run.sh my-api.csv
```

## 🔧 Configuration

Edit `generator-config.json` to customize:

```json
{
  "baseUrl": "https://api.myapp.com",  // Your API URL
  "outputDirectories": {
    "backend": {
      "routes": "../src/routes/generated",  // Change output location
      "controllers": "../src/controllers/generated"
    }
  },
  "templateSettings": {
    "backend": {
      "includeValidation": true,  // Enable/disable validation
      "includeErrorHandling": true
    },
    "frontend": {
      "includeHooks": true,  // Enable/disable React hooks
      "httpClient": "fetch"  // fetch | axios
    }
  },
  "codeStyle": {
    "indent": 2,           // 2 or 4 spaces
    "quotes": "single",    // single or double
    "semicolons": true     // true or false
  }
}
```

## 📚 Next Steps

### 1. Complete Example

Try the complete example with 40+ endpoints:

```bash
npm run generate -- examples/complete-api-example.csv
```

### 2. Read the Full Guide

```bash
cat USAGE_GUIDE.md
```

### 3. Explore Features

```bash
cat FEATURES.md
```

### 4. Import to Postman

1. Open Postman
2. Click "Import"
3. Select `output/docs/postman-collection.json`
4. Start testing your API!

### 5. Set Up Swagger UI

```bash
# Serve the OpenAPI spec
npx serve output/docs/
```

Visit http://localhost:3000/openapi.json in Swagger UI

## 🎯 Common Use Cases

### Use Case 1: REST API for Mobile App

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
auth,login,POST,/auth/login,Login,false,false,false,"{""email"": ""string"", ""password"": ""string""}","{""token"": ""string""}",{}
posts,get_feed,GET,/posts/feed,Get post feed,true,false,false,{},"{""posts"": []}",{}
posts,create_post,POST,/posts,Create post,true,true,false,"{""text"": ""string"", ""image"": ""File""}","{""postId"": ""string""}",{}
```

### Use Case 2: Admin Dashboard API

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
admin,get_stats,GET,/admin/stats,Get statistics,true,false,false,{},"{""users"": ""number"", ""revenue"": ""number""}",{}
admin,get_users,GET,/admin/users,Get all users,true,false,false,{},"{""users"": []}",{}
admin,ban_user,POST,/admin/users/:userId/ban,Ban user,true,false,false,"{""reason"": ""string""}","{""success"": ""boolean""}",{}
```

### Use Case 3: File Processing Service

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
convert,pdf_to_word,POST,/convert/pdf-to-word,Convert PDF to Word,false,true,false,"{""file"": ""File""}","{""jobId"": ""string""}","{""quality"": ""high""}"
convert,image_resize,POST,/convert/image-resize,Resize image,false,true,false,"{""file"": ""File""}","{""jobId"": ""string""}","{""width"": 800, ""height"": 600}"
```

## 💡 Tips & Tricks

### Tip 1: Start Small
Begin with 5-10 endpoints, then expand

### Tip 2: Use Categories
Group related endpoints in the same category

### Tip 3: Consistent Naming
Use snake_case for `endpoint_name` (e.g., `get_user`, `create_post`)

### Tip 4: Validate First
Always run `npm run validate` before generating

### Tip 5: Version Control
Keep your CSV files in git for tracking changes

### Tip 6: Incremental Updates
Regenerate after adding new endpoints - existing files update automatically

## 🐛 Troubleshooting

### Problem: "ts-node: command not found"
```bash
npm install
```

### Problem: CSV parsing error
- Check that JSON strings use double quotes: `"{\"key\": \"value\"}"`
- Ensure no extra commas in CSV rows

### Problem: Generated code has errors
- Run `npm run validate -- your-file.csv` first
- Check that all required columns are present

### Problem: Types not generated correctly
Use explicit type names in CSV:
- `"string"` not `"text"`
- `"number"` not `"int"`
- `["string"]` for arrays

## 🎉 Success!

You now have:
- ✅ Generated backend routes and controllers
- ✅ Type-safe frontend API client
- ✅ React hooks for easy integration
- ✅ Complete documentation
- ✅ Postman collection for testing

## 📞 Need Help?

- Read the full [USAGE_GUIDE.md](./USAGE_GUIDE.md)
- Check [FEATURES.md](./FEATURES.md) for all capabilities
- See [examples/](./examples/) for more CSV examples
- Review generated code in `output/` directory

---

**Total Time:** ~5 minutes ⏱️

**Lines of Code Generated:** ~1000+ 📝

**Endpoints Created:** 19+ 🚀

Happy coding! 💻✨
