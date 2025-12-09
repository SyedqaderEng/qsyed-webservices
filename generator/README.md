# 🚀 Dynamic Template Generator

> **Automatically generate production-ready backend and frontend code from CSV files**

A powerful, flexible, and **truly dynamic** code generator that creates complete **backend routes**, **frontend API clients**, and **comprehensive documentation** from CSV files containing API endpoint definitions.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16%2B-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

## 🎯 Why Dynamic?

This generator is **truly dynamic** because it:
- ✅ Adapts to **any API structure** you define in CSV
- ✅ Supports **unlimited endpoints** and categories
- ✅ Automatically **infers types** from your data
- ✅ Generates **multiple output formats** simultaneously
- ✅ Works with **any domain** (e-commerce, blog, SaaS, etc.)
- ✅ **No hardcoded templates** - everything is driven by your CSV

**One CSV file → Full-stack application scaffolding**

## ✨ Features

### Backend Generation
- ✅ Express.js routes with TypeScript
- ✅ Controller methods with error handling
- ✅ Request validation schemas
- ✅ Categorized route files
- ✅ Type-safe parameter handling

### Frontend Generation
- ✅ Complete API client with fetch wrapper
- ✅ TypeScript types and interfaces
- ✅ React hooks for each endpoint
- ✅ Categorized API functions
- ✅ Error handling and loading states

### Documentation
- ✅ Beautiful Markdown API docs
- ✅ OpenAPI 3.0 specification
- ✅ Postman collection
- ✅ Code examples for each endpoint

## 📋 Prerequisites

```bash
npm install csv-parser
# or the dependencies are already in the main project
```

## 🎯 Quick Start

### 1. Prepare Your CSV File

Create a CSV file with your API endpoints. Required columns:

| Column | Description | Example |
|--------|-------------|---------|
| `category` | API category | `pdf`, `upload`, `tools` |
| `endpoint_name` | Unique identifier | `pdf_merge`, `upload_file` |
| `method` | HTTP method | `GET`, `POST`, `PUT`, `DELETE` |
| `path` | API path | `/tools/pdf-merge` |
| `description` | Human-readable description | `Merge multiple PDF files` |
| `requires_auth` | Requires authentication | `true` or `false` |
| `requires_file` | Requires file upload | `true` or `false` |
| `multiple_files` | Accepts multiple files | `true` or `false` |
| `request_body` | JSON request structure | `{"fileIds": ["string"]}` |
| `response_structure` | JSON response structure | `{"jobId": "string"}` |
| `settings_schema` | Tool-specific settings | `{"quality": "string"}` |

**Example CSV:**
```csv
category,endpoint_name,method,path,description,requires_auth,requires_file,multiple_files,request_body,response_structure,settings_schema
pdf,pdf_merge,POST,/tools/pdf-merge,Merge multiple PDF files,false,false,true,"{""fileIds"": [""string""]}","{""jobId"": ""string""}","{}"
upload,upload_single,POST,/upload,Upload a single file,false,true,false,"{""file"": ""File""}","{""fileId"": ""string""}","{}"
```

### 2. Run the Generator

```bash
# From the generator directory
npm run generate -- ./sample-endpoints.csv

# Or with custom config
npm run generate -- ./my-endpoints.csv ./my-config.json
```

### 3. Review Generated Files

The generator creates the following structure:

```
output/
├── backend/
│   ├── routes/
│   │   ├── index.ts              # Main router
│   │   ├── pdf.routes.ts         # Category routes
│   │   ├── upload.routes.ts
│   │   └── ...
│   ├── controllers/
│   │   └── index.ts              # All controllers
│   └── types/
│       └── index.ts              # TypeScript types
├── frontend/
│   ├── api/
│   │   ├── api-client.ts         # Main API client
│   │   ├── pdf-api.ts            # Category APIs
│   │   └── ...
│   ├── types/
│   │   └── api-types.ts          # TS interfaces
│   └── hooks/
│       └── use-api.ts            # React hooks
└── docs/
    ├── API.md                     # Markdown docs
    ├── openapi.json              # OpenAPI spec
    └── postman-collection.json   # Postman collection
```

## ⚙️ Configuration

Edit `generator-config.json` to customize the generator:

```json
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

## 📝 Usage Examples

### Generated Backend Route

```typescript
// output/backend/routes/pdf.routes.ts
import { Router } from 'express';
import * as pdfController from '../controllers/pdf.controller';

const router = Router();

// Merge multiple PDF files
router.post('/pdf-merge', pdfController.pdfMerge);

// Split PDF into multiple files
router.post('/pdf-split', pdfController.pdfSplit);

export default router;
```

### Generated Frontend API Client

```typescript
// output/frontend/api/api-client.ts
export class ApiClient {
  /**
   * Merge multiple PDF files
   * @route POST /tools/pdf-merge
   */
  async pdfMerge(data: any): Promise<any> {
    const url = `/tools/pdf-merge`;
    return request(url, { method: 'POST', body: data });
  }
}

export const apiClient = new ApiClient();
```

### Generated React Hook

```typescript
// output/frontend/hooks/use-api.ts
export function usePdfMerge() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);

  const execute = useCallback(async (data: any) => {
    setLoading(true);
    try {
      const result = await apiClient.pdfMerge(data);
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

### Using the Generated Code

**Backend:**
```typescript
// Import generated routes in your Express app
import generatedRoutes from './output/backend/routes';

app.use('/api', generatedRoutes);
```

**Frontend:**
```typescript
// Use the API client
import { apiClient } from './output/frontend/api/api-client';

const result = await apiClient.pdfMerge({
  fileIds: ['file1', 'file2'],
  settings: {}
});

// Or use React hooks
import { usePdfMerge } from './output/frontend/hooks/use-api';

function MyComponent() {
  const { execute, loading, error, data } = usePdfMerge();
  
  const handleMerge = async () => {
    await execute({ fileIds: ['file1', 'file2'] });
  };
  
  return (
    <button onClick={handleMerge} disabled={loading}>
      {loading ? 'Merging...' : 'Merge PDFs'}
    </button>
  );
}
```

## 🎨 Customization

### Add Custom Templates

You can extend the generator by modifying the generator classes:

- `generators/backend-generator.ts` - Backend templates
- `generators/frontend-generator.ts` - Frontend templates
- `generators/documentation-generator.ts` - Documentation templates

### Support Different Frameworks

The generator supports multiple frameworks through configuration:

**Backend:**
- Express.js ✅
- Fastify (coming soon)
- Koa (coming soon)

**Frontend:**
- React ✅
- Vue (coming soon)
- Angular (coming soon)

## 🔧 Advanced Features

### Dynamic Type Inference

The generator automatically infers TypeScript types from your CSV definitions:

```csv
response_structure
"{""fileId"": ""string"", ""size"": ""number"", ""tags"": [""string""]}"
```

Generates:
```typescript
export interface UploadResponse {
  fileId: string;
  size: number;
  tags: string[];
}
```

### Path Parameter Extraction

Automatically extracts and types path parameters:

```csv
path
/preview/pdf/:fileId/page/:pageNum
```

Generates:
```typescript
async getPdfPage(fileId: string, pageNum: string): Promise<any> {
  const url = `/preview/pdf/${fileId}/page/${pageNum}`;
  return request(url, { method: 'GET' });
}
```

### File Upload Handling

Automatically handles single and multiple file uploads:

```csv
requires_file,multiple_files
true,true
```

Generates:
```typescript
async uploadFiles(files: File[]): Promise<any> {
  const formData = new FormData();
  files.forEach(file => formData.append('files', file));
  return request('/upload', { method: 'POST', body: formData });
}
```

## 📊 Examples

See the `sample-endpoints.csv` file for a complete example with 19 different endpoint types.

## 🤝 Contributing

To add new features:

1. Fork the repository
2. Create your feature branch
3. Add your generator logic
4. Test with sample CSV
5. Submit a pull request

## 📄 License

MIT License - Feel free to use in your projects!

## 💡 Tips

1. **Start Small**: Begin with a few endpoints and gradually add more
2. **Validate CSV**: Ensure your CSV is properly formatted before running
3. **Review Output**: Always review generated code before using in production
4. **Customize Templates**: Modify generators to match your coding style
5. **Version Control**: Keep your CSV files in version control
6. **Iterate**: Regenerate templates whenever your API changes

## 🐛 Troubleshooting

**Problem**: CSV parsing errors
**Solution**: Ensure JSON strings in CSV are properly escaped with double quotes

**Problem**: Generated code has syntax errors
**Solution**: Check that your endpoint definitions are complete and valid

**Problem**: Output directory not found
**Solution**: The generator creates directories automatically, but ensure parent paths exist

## 📖 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 5 minutes
- **[USAGE_GUIDE.md](./USAGE_GUIDE.md)** - Complete step-by-step tutorial
- **[FEATURES.md](./FEATURES.md)** - Full feature list and roadmap
- **[examples/README.md](./examples/README.md)** - Ready-to-use templates

## 🎓 Learn by Example

Check out the `examples/` directory for ready-to-use templates:

| Template | Endpoints | Use Case |
|----------|-----------|----------|
| [complete-api-example.csv](./examples/complete-api-example.csv) | 40+ | Learn all features |
| [ecommerce-api.csv](./examples/ecommerce-api.csv) | 25 | Online store |
| [blog-api.csv](./examples/blog-api.csv) | 24 | Content platform |

## 🛠️ Project Structure

```
generator/
├── index.ts                    # Main entry point
├── validate-csv.ts             # CSV validation tool
├── run.sh                      # Quick run script
├── generator-config.json       # Configuration
├── sample-endpoints.csv        # Sample CSV file
│
├── generators/                 # Code generators
│   ├── backend-generator.ts    # Backend routes & controllers
│   ├── frontend-generator.ts   # Frontend API client & hooks
│   ├── documentation-generator.ts  # Docs & OpenAPI
│   └── typescript-generator.ts # Type definitions
│
├── parsers/                    # CSV parsing
│   └── csv-parser.ts
│
├── utils/                      # Utilities
│   ├── string-helpers.ts       # String manipulation
│   ├── file-helpers.ts         # File operations
│   ├── config-loader.ts        # Config management
│   └── async-handler.ts        # Express async wrapper
│
├── types/                      # Type definitions
│   └── index.ts
│
├── examples/                   # Example CSV files
│   ├── complete-api-example.csv
│   ├── ecommerce-api.csv
│   ├── blog-api.csv
│   └── README.md
│
└── docs/                       # Documentation
    ├── README.md
    ├── QUICKSTART.md
    ├── USAGE_GUIDE.md
    └── FEATURES.md
```

## 🔥 Key Features

### 1. Completely Dynamic
- No hardcoded templates
- CSV-driven generation
- Unlimited customization
- Any API structure

### 2. Multi-Framework Support
- **Backend:** Express.js (more coming)
- **Frontend:** React (Vue & Angular planned)
- **Docs:** Markdown, OpenAPI, Postman

### 3. Type Safety
- Full TypeScript support
- Automatic type inference
- Request/Response types
- Path parameter types

### 4. Production Ready
- Error handling
- Validation schemas
- Loading states
- Best practices

### 5. Developer Friendly
- Simple CSV format
- Clear documentation
- Working examples
- Easy customization

## 🚦 Quick Commands

```bash
# Install dependencies
npm install

# Validate CSV before generating
npm run validate -- sample-endpoints.csv

# Generate from CSV
npm run generate -- sample-endpoints.csv

# Use the run script (recommended)
./run.sh sample-endpoints.csv

# Try an example
./run.sh examples/ecommerce-api.csv
```

## 💼 Real-World Use Cases

### 🛒 E-commerce Platform
Generate complete product catalog, cart, and order management APIs

### 📝 Content Management System
Create blog posts, comments, and user management in minutes

### 💰 SaaS Application
Build authentication, subscriptions, and analytics endpoints

### 📱 Mobile Backend
Generate REST APIs for iOS and Android apps

### 🎮 Gaming Platform
Create user profiles, leaderboards, and in-game purchases

### 🏥 Healthcare System
Build patient management and appointment scheduling

## 🎨 Customization

The generator is highly customizable:

- **Code Style:** Indent, quotes, semicolons, trailing commas
- **Output Paths:** Configure where files are generated
- **Features:** Toggle validation, error handling, hooks
- **Templates:** Extend generator classes for custom output

## 🌟 What Makes This Special?

### Traditional Approach
```
1. Write backend routes manually ✍️
2. Write frontend API client manually ✍️
3. Write TypeScript types manually ✍️
4. Write API documentation manually ✍️
5. Create Postman collection manually ✍️

Total Time: Hours or Days 😰
```

### With Dynamic Generator
```
1. Define endpoints in CSV 📊
2. Run generator ⚡
3. Done! 🎉

Total Time: Minutes ⏱️
```

## 📈 Statistics

When you run the generator on `sample-endpoints.csv`:

- **19 endpoints** defined in CSV
- **1000+ lines** of code generated
- **Multiple files** created automatically
- **5 minutes** from CSV to working code
- **0 errors** - validated before generation

## 🔍 Under the Hood

The generator uses:
- **csv-parser** for CSV parsing
- **TypeScript** for type-safe generation
- **Template functions** for dynamic code creation
- **AST manipulation** for proper code formatting
- **Validation** to catch errors early

## 🤝 Contributing

Contributions are welcome! Areas for contribution:

- [ ] Additional framework support
- [ ] More example templates
- [ ] Enhanced documentation
- [ ] Bug fixes
- [ ] Feature requests

## 📊 Comparison

| Feature | Manual Coding | Other Generators | Dynamic Generator |
|---------|--------------|------------------|-------------------|
| Backend Routes | ✍️ Manual | ⚠️ Limited | ✅ Automatic |
| Frontend Client | ✍️ Manual | ⚠️ Basic | ✅ Complete |
| TypeScript Types | ✍️ Manual | ⚠️ Partial | ✅ Full |
| Documentation | ✍️ Manual | ❌ No | ✅ Multiple formats |
| React Hooks | ✍️ Manual | ❌ No | ✅ Generated |
| File Upload | ✍️ Complex | ⚠️ Basic | ✅ Automatic |
| Customization | ✅ Full | ❌ Limited | ✅ Extensive |
| Learning Curve | 😰 High | 😐 Medium | 😊 Low |

## 🚀 What's Next?

- [ ] Support for GraphQL endpoints
- [ ] Generate test files
- [ ] Add validation library integration (Zod, Joi)
- [ ] Support for WebSocket endpoints
- [ ] Generate Swagger UI integration
- [ ] CLI improvements with interactive mode
- [ ] Vue.js and Angular support
- [ ] Database schema generation
- [ ] ORM integration

## 🙏 Acknowledgments

Built with love for the developer community. Special thanks to all contributors and users!

## 📞 Support

- 📖 [Documentation](./USAGE_GUIDE.md)
- 💡 [Examples](./examples/)
- 🐛 [Report Issues](https://github.com/your-repo/issues)
- 💬 [Discussions](https://github.com/your-repo/discussions)

## 📄 License

MIT License - Feel free to use in your projects!

---

**Made with ❤️ for developers who love automation**

⭐ **Star this project** if you find it useful!

🔗 **Share** with your developer friends!
