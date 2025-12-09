# 📖 Usage Guide - Dynamic Template Generator

## Complete Step-by-Step Tutorial

### Step 1: Understand the CSV Format

The generator reads endpoint definitions from a CSV file. Each row represents one API endpoint.

#### Required Columns:

1. **category** - Groups related endpoints (e.g., `pdf`, `upload`, `tools`)
2. **endpoint_name** - Unique identifier (e.g., `pdf_merge`, `upload_file`)
3. **method** - HTTP method (`GET`, `POST`, `PUT`, `DELETE`, `PATCH`)
4. **path** - API path (e.g., `/tools/pdf-merge`, `/upload/:fileId`)
5. **description** - Human-readable description
6. **requires_auth** - Boolean (`true`/`false`) - Does it need authentication?
7. **requires_file** - Boolean (`true`/`false`) - Does it accept file upload?
8. **multiple_files** - Boolean (`true`/`false`) - Multiple files allowed?
9. **request_body** - JSON string of request structure
10. **response_structure** - JSON string of response structure
11. **settings_schema** - JSON string of settings (optional)

### Step 2: Create Your CSV File

**Example: `my-api-endpoints.csv`**

```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
user,create_user,POST,/users,Create a new user,false,false,false,"{""name"": ""string"", ""email"": ""string""}","{""userId"": ""string"", ""name"": ""string""}",{}
user,get_user,GET,/users/:userId,Get user by ID,true,false,false,{},"{""userId"": ""string"", ""name"": ""string"", ""email"": ""string""}",{}
user,update_user,PUT,/users/:userId,Update user information,true,false,false,"{""name"": ""string""}","{""userId"": ""string"", ""updated"": ""boolean""}",{}
user,delete_user,DELETE,/users/:userId,Delete a user,true,false,false,{},"{""message"": ""string""}",{}
file,upload_file,POST,/files/upload,Upload a file,true,true,false,"{""file"": ""File""}","{""fileId"": ""string"", ""url"": ""string""}",{}
file,upload_multiple,POST,/files/upload/multiple,Upload multiple files,true,true,true,"{""files"": ""File[]""}","{""files"": [{""fileId"": ""string""}]}",{}
file,download_file,GET,/files/:fileId/download,Download a file,true,false,false,{},Binary file data,{}
```

### Step 3: Configure the Generator (Optional)

Edit `generator-config.json` or create your own:

```json
{
  "version": "1.0.0",
  "baseUrl": "https://api.myapp.com",
  "outputDirectories": {
    "backend": {
      "routes": "../src/routes/generated",
      "controllers": "../src/controllers/generated",
      "types": "../src/types/generated"
    },
    "frontend": {
      "api": "./output/frontend/api",
      "types": "./output/frontend/types",
      "hooks": "./output/frontend/hooks"
    },
    "docs": "./output/docs"
  },
  "templateSettings": {
    "backend": {
      "framework": "express",
      "typescript": true,
      "includeValidation": true,
      "includeErrorHandling": true
    },
    "frontend": {
      "framework": "react",
      "typescript": true,
      "includeHooks": true,
      "includeTypes": true,
      "httpClient": "fetch"
    }
  },
  "codeStyle": {
    "indent": 2,
    "quotes": "single",
    "semicolons": true,
    "trailingComma": "es5"
  }
}
```

### Step 4: Run the Generator

**Option 1: Using the run script (Recommended)**
```bash
cd generator
./run.sh my-api-endpoints.csv
```

**Option 2: Using npm**
```bash
cd generator
npm install
npm run generate -- my-api-endpoints.csv
```

**Option 3: Direct execution**
```bash
cd generator
ts-node index.ts my-api-endpoints.csv generator-config.json
```

### Step 5: Review Generated Files

The generator creates a complete file structure:

```
generator/output/
├── backend/
│   ├── routes/
│   │   ├── index.ts           # Main router that combines all routes
│   │   ├── user.routes.ts     # User-related routes
│   │   └── file.routes.ts     # File-related routes
│   ├── controllers/
│   │   └── index.ts           # All controller methods
│   └── types/
│       └── index.ts           # TypeScript type definitions
├── frontend/
│   ├── api/
│   │   ├── api-client.ts      # Complete API client class
│   │   ├── user-api.ts        # User API functions
│   │   └── file-api.ts        # File API functions
│   ├── types/
│   │   └── api-types.ts       # Request/Response types
│   └── hooks/
│       └── use-api.ts         # React hooks for each endpoint
└── docs/
    ├── API.md                  # Markdown documentation
    ├── openapi.json           # OpenAPI 3.0 specification
    └── postman-collection.json # Postman collection
```

### Step 6: Use the Generated Code

#### Backend Usage

1. **Copy generated routes to your project:**
```bash
cp output/backend/routes/* ../src/routes/
```

2. **Import and use in your Express app:**
```typescript
// src/server.ts
import express from 'express';
import generatedRoutes from './routes';

const app = express();

app.use('/api', generatedRoutes);

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

3. **Implement controller logic:**
```typescript
// The generator creates method stubs, you fill in the logic
export const createUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, email } = req.body;
    
    // Your business logic here
    const user = await userService.create({ name, email });
    
    res.status(201).json({
      success: true,
      data: user,
    });
  }
);
```

#### Frontend Usage

1. **Copy generated files to your frontend project:**
```bash
cp -r output/frontend/* ../frontend/src/
```

2. **Use the API client:**
```typescript
// Using the API client directly
import { apiClient } from './api/api-client';

async function createUser() {
  try {
    const user = await apiClient.createUser({
      name: 'John Doe',
      email: 'john@example.com'
    });
    console.log('User created:', user);
  } catch (error) {
    console.error('Failed to create user:', error);
  }
}
```

3. **Use React hooks (recommended):**
```tsx
import { useCreateUser, useGetUser } from './hooks/use-api';

function UserForm() {
  const { execute: createUser, loading, error, data } = useCreateUser();
  
  const handleSubmit = async (formData) => {
    try {
      await createUser({
        name: formData.name,
        email: formData.email
      });
      alert('User created successfully!');
    } catch (err) {
      alert('Failed to create user');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create User'}
      </button>
      {error && <div className="error">{error.message}</div>}
    </form>
  );
}
```

### Step 7: Import Documentation

#### Postman
1. Open Postman
2. Click "Import"
3. Select `output/docs/postman-collection.json`
4. Your entire API is now available for testing!

#### OpenAPI/Swagger
1. Copy `output/docs/openapi.json` to your API project
2. Serve it with Swagger UI
3. You now have interactive API documentation!

## 🎯 Real-World Examples

### Example 1: E-commerce API

**CSV:**
```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
product,list_products,GET,/products,Get all products,false,false,false,{},"{""products"": []}",{}
product,get_product,GET,/products/:productId,Get product details,false,false,false,{},"{""id"": ""string"", ""name"": ""string"", ""price"": ""number""}",{}
product,create_product,POST,/products,Create a new product,true,false,false,"{""name"": ""string"", ""price"": ""number""}","{""productId"": ""string""}",{}
cart,add_to_cart,POST,/cart,Add item to cart,true,false,false,"{""productId"": ""string"", ""quantity"": ""number""}","{""cartId"": ""string""}",{}
order,create_order,POST,/orders,Create an order,true,false,false,"{""cartId"": ""string""}","{""orderId"": ""string"", ""total"": ""number""}",{}
```

**Result:** Complete e-commerce API with frontend and backend in minutes!

### Example 2: File Processing API

**CSV:**
```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
pdf,merge_pdf,POST,/tools/pdf-merge,Merge PDF files,false,false,true,"{""fileIds"": [""string""]}","{""jobId"": ""string""}","{""order"": ""string""}"
pdf,split_pdf,POST,/tools/pdf-split,Split PDF file,false,false,false,"{""fileId"": ""string""}","{""jobId"": ""string""}","{""mode"": ""pages"", ""pagesPerFile"": 5}"
image,resize_image,POST,/tools/image-resize,Resize an image,false,true,false,"{""file"": ""File""}","{""jobId"": ""string""}","{""width"": 800, ""height"": 600}"
```

**Result:** File processing API with job queue support!

## 💡 Advanced Tips

### Tip 1: Using Environment Variables

Modify the config to use environment variables:

```json
{
  "baseUrl": "${API_BASE_URL}",
  ...
}
```

### Tip 2: Nested Response Structures

For complex nested responses:

```csv
response_structure
"{""user"": {""id"": ""string"", ""profile"": {""name"": ""string"", ""age"": ""number""}}, ""token"": ""string""}"
```

### Tip 3: Array Responses

For array responses:

```csv
response_structure
"{""items"": [{""id"": ""string"", ""name"": ""string""}], ""total"": ""number"", ""page"": ""number""}"
```

### Tip 4: Settings with Enums

For tool-specific settings:

```csv
settings_schema
"{""quality"": ""low|medium|high"", ""format"": ""jpg|png|webp"", ""optimize"": ""boolean""}"
```

## 🔧 Troubleshooting

### Issue: CSV parsing error
**Solution:** Ensure JSON strings are properly escaped with double quotes:
```csv
"{""name"": ""string""}"  ✅ Correct
"{'name': 'string'}"      ❌ Wrong
```

### Issue: Generated code has linting errors
**Solution:** Adjust `codeStyle` in the config to match your ESLint rules

### Issue: Types not generated correctly
**Solution:** Use explicit type names in CSV:
- `"string"` for strings
- `"number"` for numbers
- `"boolean"` for booleans
- `["string"]` for arrays

### Issue: Routes not working
**Solution:** Ensure path parameters match controller implementation:
```csv
/users/:userId  ✅ Correct
/users/:id      ❌ Different name
```

## 📚 Additional Resources

- [Sample CSV Files](./samples/)
- [Generated Examples](./examples/)
- [API Best Practices](./docs/best-practices.md)

## 🎓 Learn by Example

Check out the `sample-endpoints.csv` file included in this directory for a comprehensive example with 19 different endpoint types covering:
- File uploads (single & multiple)
- Path parameters
- Query parameters
- Different HTTP methods
- Authentication requirements
- Various response types

---

Happy coding! 🚀
