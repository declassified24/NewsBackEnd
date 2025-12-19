# Documentation

## Articles

### Data
An article object contains the following fields:

- `id` (integer): Unique identifier of the article.
- `title` (string): Title of the article.
- `slug` (string): URL-friendly identifier.
- `excerpt` (string): Short summary of the article.
- `content` (string): Full content of the article.
- `publishedAt` (datetime): Publication timestamp.
- `readingTime` (integer): Estimated reading time in minutes.
- `views` (integer): Number of views.
- `isFeatured` (boolean): Marks if the article is featured.
- `source` (string, optional): Source of the article.
- `coverImage` (object): 
  - `url` (string): URL of the image.
  - `alternativeText` (string): Alt text for the image.
- `category` (object):
  - `id` (integer)
  - `name` (string)
  - `slug` (string)
- `authors` (array of objects):
  - `username` (string)
  - `email` (string)
- `tags` (array of objects):
  - `name` (string)

### Endpoints

#### GET `/articles`
Retrieve a list of published articles with optional filters, sorting, pagination, and population of related fields.

**Query Parameters:**
- `filters` (JSON string, optional)
- `sort` (string, optional, format: `field:order`)
- `pagination` (object, optional): `{ page: number, pageSize: number }`
- `populate` (string, optional): Comma-separated relations to populate.

**Response:**
- `data` (array): List of article objects.
- `meta.pagination` (object): Pagination info.

#### GET `/articles/featured`
Retrieve a list of featured articles.

**Query Parameters:**
Same as `/articles`.

**Response:**
- `data` (array): List of featured articles.
- `meta.pagination` (object): Pagination info.

#### GET `/articles/:slug`
Retrieve a single article by its slug.

**URL Parameters:**
- `slug` (string): Article slug.

**Response:**
- `data` (object): Article object.

#### GET `/articles/search`
Search articles by title, excerpt, or content.

**Query Parameters:**
- `q` or `search` (string): Search term.
- `filters` (JSON string, optional)
- `sort` (string, optional)
- `pagination` (object, optional)
- `populate` (string, optional)

**Response:**
- `data` (array): List of matched articles.
- `meta.pagination` (object)
- `meta.search`:
  - `term` (string): Search term.
  - `resultsCount` (integer): Number of results returned.

#### POST `/articles`
Create a new article.

**Request Body:**
- `data` (object): Article data. Must include `title`.

**Response:**
- `data` (object): Created article.

#### PUT `/articles/:id`
Update an existing article.

**URL Parameters:**
- `id` (integer): Article ID.

**Request Body:**
- `data` (object): Fields to update.

**Response:**
- `data` (object): Updated article.

#### PATCH `/articles/:id/publish`
Publish an article by setting its `publishedAt` to current timestamp.

**URL Parameters:**
- `id` (integer): Article ID.

**Response:**
- `data` (object): Published article.

#### DELETE `/articles/:id`
Delete an article.

**URL Parameters:**
- `id` (integer): Article ID.

**Response:**
- `data` (object): Deleted article.
---

## Categories

This section describes the API endpoints for managing and retrieving **Category** data. These endpoints interact with the `api::category.category` collection type in Strapi.

### Data

A Category object contains the following base fields:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | integer | Unique identifier of the category. |
| `slug` | string | URL-friendly identifier, automatically generated from `name` if not provided on creation/update. |
| `name` | string | Display name of the category. |
| `articles` | object (optional) | Only returned when populated, providing a **count** of related articles. |

> **Strapi Lifecycles:**
> The provided code includes `beforeCreate` and `beforeUpdate` lifecycle hooks. If the `name` is provided and the `slug` is either missing or empty, a `slug` is **automatically generated** from the `name` using a `simpleSlugify` utility.

---

### Endpoints

#### Base Strapi Methods (CRUD)

The following endpoints utilize the default **Strapi Core Controller** methods for CRUD (Create, Read, Update, Delete) operations, configured to allow unauthenticated access (`auth: false`).

##### **GET** `/categories`

Retrieve a list of categories. Supports filtering, sorting, and population.

* **Handler:** `category.find` (Custom implementation)
* **Query Parameters:**
    * `filters` (JSON string, optional): Fields to filter the results.
    * `sort` (string, optional, format: `field:order`): Field and order for sorting (e.g., `name:asc`).
    * `populate` (string, optional): Currently accepts the value `articles` to populate a **count** of associated articles.
* **Returns:** An array of category objects, potentially including the article count if populated.

##### **POST** `/categories`

Create a new category.

* **Handler:** `category.create` (Default Strapi)
* **Request Body:**
    * `data` (object): Category data. Must include `name`.
* **Returns:** The newly created category object.

##### **PUT** `/categories/:id`

Update an existing category by its ID.

* **Handler:** `category.update` (Default Strapi)
* **URL Parameters:**
    * `id` (integer): Category ID.
* **Request Body:**
    * `data` (object): Fields to update (e.g., `name`).
* **Returns:** The updated category object.

##### **DELETE** `/categories/:id`

Delete a category by its ID.

* **Handler:** `category.delete` (Default Strapi)
* **URL Parameters:**
    * `id` (integer): Category ID.
* **Returns:** The deleted category object.

#### Custom Endpoint

##### **GET** `/categories/:slug`

Retrieve a single category by its unique slug. This is a custom controller method.

* **Handler:** `category.findBySlug` (Custom implementation)
* **URL Parameters:**
    * `slug` (string): The category slug.
* **Returns:** A single category object. It automatically populates the **count** of related articles.
    * **Success:** `{ "data": { id: 1, name: "Technology", slug: "technology", articles: { count: 42 } } }`
    * **Error:** Returns HTTP 404 if no category with the given slug is found.