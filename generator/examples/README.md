# 📚 Example CSV Templates

This directory contains ready-to-use CSV templates for common API types.

## Available Templates

### 1. Complete API Example (`complete-api-example.csv`)
A comprehensive example with 40+ endpoints covering:
- User authentication and management
- Product catalog
- Shopping cart
- Orders and payments
- File uploads
- Admin operations
- Analytics
- Search functionality
- Webhooks

**Perfect for:** Learning all generator features

```bash
npm run generate -- examples/complete-api-example.csv
```

---

### 2. E-commerce API (`ecommerce-api.csv`)
A full-featured e-commerce backend with:
- User authentication
- Product management with images
- Shopping cart operations
- Order processing
- Payment integration
- Reviews and ratings
- Wishlist functionality

**Perfect for:** Online store, marketplace

```bash
npm run generate -- examples/ecommerce-api.csv
```

**Endpoints:** 25
**Categories:** 7 (auth, product, cart, order, payment, review, wishlist)

---

### 3. Blog API (`blog-api.csv`)
A complete blogging platform with:
- User profiles and authentication
- Blog post CRUD
- Comments system
- Like/Unlike functionality
- Tags and categorization
- Follow/Unfollow users
- Search functionality

**Perfect for:** Blog, Medium-like platform, CMS

```bash
npm run generate -- examples/blog-api.csv
```

**Endpoints:** 24
**Categories:** 8 (auth, user, post, comment, like, tag, follow, search)

---

## How to Use

### 1. Generate from Example

```bash
cd generator
npm run generate -- examples/ecommerce-api.csv
```

### 2. Customize the Example

Copy an example and modify it:

```bash
cp examples/blog-api.csv my-blog-api.csv
# Edit my-blog-api.csv with your changes
npm run generate -- my-blog-api.csv
```

### 3. Validate Before Generating

```bash
npm run validate -- examples/blog-api.csv
```

## Template Comparison

| Feature | Complete | E-commerce | Blog |
|---------|----------|------------|------|
| Endpoints | 40+ | 25 | 24 |
| File Upload | ✅ | ✅ | ✅ |
| Authentication | ✅ | ✅ | ✅ |
| Search | ✅ | ❌ | ✅ |
| Payments | ✅ | ✅ | ❌ |
| Social Features | ❌ | ❌ | ✅ |
| Admin Panel | ✅ | ❌ | ❌ |
| Webhooks | ✅ | ❌ | ❌ |

## Create Your Own Template

### Step 1: Start with a Template

Choose the closest template to your needs:
- **SaaS Application** → Start with `complete-api-example.csv`
- **Online Store** → Start with `ecommerce-api.csv`
- **Content Platform** → Start with `blog-api.csv`

### Step 2: Modify Categories

Add or remove categories based on your needs:

```csv
category,endpoint_name,method,path,...
booking,create_booking,POST,/bookings,...
booking,get_bookings,GET,/bookings,...
```

### Step 3: Add Endpoints

Add specific endpoints for your business logic:

```csv
notification,send_notification,POST,/notifications,...
analytics,get_dashboard_stats,GET,/analytics/dashboard,...
```

### Step 4: Generate and Test

```bash
npm run validate -- my-custom-api.csv
npm run generate -- my-custom-api.csv
```

## Industry-Specific Templates (Coming Soon)

### Healthcare API
- Patient management
- Appointments
- Medical records
- Prescriptions

### Education Platform API
- Course management
- Student enrollment
- Assignments
- Grading

### Real Estate API
- Property listings
- Search and filters
- Appointments
- Inquiries

### Social Media API
- User profiles
- Posts and feeds
- Messages
- Notifications

### Task Management API
- Projects
- Tasks
- Teams
- Time tracking

Want a specific template? Open an issue on GitHub!

## Tips for Creating Templates

### 1. Group Related Endpoints
```csv
user,get_user,GET,/users/:userId,...
user,update_user,PUT,/users/:userId,...
user,delete_user,DELETE,/users/:userId,...
```

### 2. Use Consistent Naming
- Use snake_case: `create_order`, `get_user_profile`
- Be descriptive: `upload_profile_avatar` not `upload_pic`

### 3. Define Clear Paths
```csv
/products/:productId          ✅ Good
/products/:id                 ❌ Ambiguous
/api/v1/products/:productId   ⚠️  Too verbose (add /api in config)
```

### 4. Specify File Uploads
```csv
requires_file,multiple_files
true,false              # Single file
true,true               # Multiple files
false,false             # No files
```

### 5. Document Responses Well
```csv
response_structure
"{""id"": ""string"", ""name"": ""string"", ""email"": ""string"", ""createdAt"": ""string""}"
```

## Testing Your Template

### 1. Validate
```bash
npm run validate -- my-template.csv
```

### 2. Generate
```bash
npm run generate -- my-template.csv
```

### 3. Check Output
```bash
ls -la output/
```

### 4. Test with Postman
1. Import `output/docs/postman-collection.json`
2. Set environment variables
3. Test endpoints

## Contributing Templates

Have a great template? Share it!

1. Create your CSV file
2. Test it thoroughly
3. Add documentation
4. Submit a pull request

---

## Need Help?

- Read the [USAGE_GUIDE.md](../USAGE_GUIDE.md)
- Check [QUICKSTART.md](../QUICKSTART.md)
- Review [FEATURES.md](../FEATURES.md)

---

**Happy Generating! 🚀**
