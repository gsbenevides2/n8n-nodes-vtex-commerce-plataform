# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-15

### Added

#### Authentication System

- **VTEX Commerce API Credential (`vtexCommerceApi`)**
  - Account Name field to identify your VTEX store
  - App Key for API authentication
  - App Token for secure API access
  - Uses headers: `X-VTEX-API-AppKey` and `X-VTEX-API-AppToken`
  - Built-in connection test using `/api/catalog/pvt/brand/list` endpoint

- **VTEX Cookie Auth Credential (`vtexCookieAuthApi`)**
  - Alternative authentication method using browser cookies
  - Account Name field
  - VtexIdclientAutCookie field (password-protected)
  - Uses header: `Cookie: VtexIdclientAutCookie={value}`
  - Ideal for browser-based authentication scenarios
  - Same connection test as API credential

- **Automatic Credential Detection**
  - Operations automatically detect which credential type is being used
  - Seamless support for both authentication methods
  - No configuration needed - just select your preferred credential

#### Product Operations

- **Get All Page Products** - Fetch all products with automatic pagination
  - Automatically loops through all pages
  - Collects all product IDs first, then fetches complete data
  - Returns individual items for each product
  - Includes full product data and specifications
  - Configurable records per page (1-50, default: 50)

- **Get Single Page Products** - Fetch a specific page of products
  - Manual pagination control
  - Specify page number (starts at 1)
  - Specify limit (1-50 items per page)
  - Returns complete product data with specifications
  - Useful for controlled/incremental data retrieval

#### Product Data Structure

Products are returned with comprehensive data:

- **Base Product Information**
  - Product ID, Name, Description
  - Brand, Categories, Department
  - Active status, Release date
  - SEO fields (Title, Description, Keywords)
  - Images, Videos
  - SKU information

- **Specifications**
  - All product specifications retrieved automatically
  - Specification name, field values
  - Field type and group information
  - Merged into product object as `specifications` field

#### Category Operations

- **Get All Categories** - Retrieve category tree structure
  - Fetches hierarchical category tree from VTEX
  - Configurable depth levels (1-10, default: 3)
  - Returns nested category structure
  - Includes category ID, name, parent relationships
  - Returns categories as individual n8n items

#### API Integration

**Product Endpoints:**

- `/api/catalog_system/pvt/products/GetProductAndSkuIds` - List product IDs
- `/api/catalog/pvt/product/{productId}` - Get product details
- `/api/catalog_system/pvt/products/{productId}/specification` - Get specifications

**Category Endpoints:**

- `/api/catalog_system/pvt/category/tree/{levels}` - Get category tree

#### Pagination System

- **Range-based pagination** using `_from` and `_to` parameters
  - Example: `_from=0&_to=49` retrieves first 50 items
  - Next page: `_from=50&_to=99`
  - Automatically calculated from page/limit in operations
  - More efficient than traditional page-number pagination

#### Dynamic URL Construction

- Base URL format: `https://{accountName}.vtexcommercestable.com.br`
- Account name extracted from credentials
- Full URLs with explicit account name in all requests
- No reliance on global baseURL configuration

### Technical Details

#### Node Configuration

- **Node name**: `vtexProducts`
- **Display name**: "VTEX Products"
- **Icon**: VTEX branding
- **Supported resources**: Product, Category
- **Credential support**: Both vtexCommerceApi and vtexCookieAuthApi

#### Error Handling

- Full support for n8n's `continueOnFail` option
- Graceful error handling with detailed error messages
- Proper error propagation with VTEX context
- Failed items include error details and pairedItem reference

#### Credential Detection Pattern

```typescript
const xAppKeyCreds = await executeFunctions.getCredentials('vtexCommerceApi').catch(() => null);
const cookieCreds = await executeFunctions.getCredentials('vtexCookieAuthApi').catch(() => null);
const credentialType = xAppKeyCreds ? 'vtexCommerceApi' : 'vtexCookieAuthApi';
const accountName = (xAppKeyCreds?.accountName as string) || (cookieCreds?.accountName as string);
```

#### Operation Pattern

All operations follow a consistent pattern:

1. Detect credential type
2. Extract account name
3. Build full URL with account name
4. Make authenticated request
5. Process and format response
6. Handle errors gracefully

### Developer Experience

- **TypeScript Implementation**
  - Full type safety throughout the codebase
  - Type definitions for all API responses
  - Proper interfaces for credentials and parameters

- **Code Quality**
  - ESLint configuration with n8n standards
  - Prettier formatting for consistent style
  - Strict TypeScript compiler settings
  - No unused variables or imports

- **Build System**
  - Automated TypeScript compilation
  - Static file copying (icons)
  - Source maps for debugging
  - Watch mode for development

### Package Information

- **Package name**: `@gsbenevides2/n8n-nodes-vtex-commerce-plataform`
- **Version**: `2.0.0`
- **Description**: "n8n community node for VTEX Commerce Catalog API integration"
- **License**: MIT
- **Author**: Guilherme da Silva Benevides (git@gui.dev.br)
- **Repository**: https://github.com/gsbenevides2/n8n-nodes-vtex-commerce-plataform
- **Registry**: GitHub Packages

### Compatibility

- **n8n**: Compatible with n8n 1.60.0 or later
- **Node.js**: As required by n8n
- **TypeScript**: 5.9.2
- **n8n Nodes API**: Version 1

### Installation

Published to GitHub Packages. Configure npm:

```bash
npm config set @gsbenevides2:registry https://npm.pkg.github.com
```

Then install:

```bash
npm install @gsbenevides2/n8n-nodes-vtex-commerce-plataform
```

Or use `.npmrc`:

```
@gsbenevides2:registry=https://npm.pkg.github.com
```

### Usage Examples

#### Example 1: Get All Products

1. Add the **VTEX Products** node to your workflow
2. Configure credentials (either API or Cookie Auth)
3. Select **Resource**: Product
4. Select **Operation**: Get All Page Products
5. Set records per page (optional, default: 50)
6. Execute the node

The node fetches all products with complete data and specifications.

#### Example 2: Get Products (Paginated)

1. Add the **VTEX Products** node
2. Configure credentials
3. Select **Resource**: Product
4. Select **Operation**: Get Single Page Products
5. Set page number (e.g., 1)
6. Set limit (e.g., 20)
7. Execute the node

Returns 20 products from page 1.

#### Example 3: Get Category Tree

1. Add the **VTEX Products** node
2. Configure credentials
3. Select **Resource**: Category
4. Select **Operation**: Get All
5. Set levels (e.g., 3 for 3 levels deep)
6. Execute the node

Returns category tree with nested structure.
