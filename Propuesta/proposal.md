# Software Development Project Proposal

## Team
### Members
* 48009 - Matias Bilicich
* 50301 - Franco Sartirana

### Repositories
* [monorepo](https://github.com/MatiasB00/DSW)

## Topic
### Description
Web portal for a wholesale printing business, where customers can create and manage orders for both supplies and printing services.

### Model

<img width="1255" height="542" alt="DiagramaDSW drawio (1)" src="https://github.com/user-attachments/assets/8a3fd066-cb67-4e79-aa4c-6881a00d3ed2" />

## Functional Scope

### Minimum Scope

Core requirements:
| Requirement | Details |
|:-|:-|
| Basic CRUD | 1. User CRUD<br>2. Provider CRUD<br>3. Product CRUD<br>4. Category CRUD |
| Dependent CRUD | 1. Order CRUD {depends on} User CRUD<br>2. Price CRUD {depends on} Product CRUD |
| List and detail views | 1. Product list filterable by name and category, sortable by price => detail view shows complete information.<br>2. Provider list searchable by business name or CUIT => provider details and corresponding buttons are displayed. |
| Use case / Epic | 1. User registration and login<br>2. Add products to the cart and manage quantities |

Additional approval requirements:
| Requirement | Details |
|:-|:-|
| CRUD | 1. User CRUD<br>2. Provider CRUD<br>3. Product CRUD<br>4. Category CRUD<br>5. Price CRUD<br>6. Order CRUD |
| Use case / Epic | 1. User registration and login<br>2. Add products to the cart and manage quantities<br>3. Check out and invoice the complete order |

### Optional Additional Scope

| Requirement | Details |
|:-|:-|
| Listings | 1. Filter providers by name in the admin panel.<br>2. List previous orders in the customer portal, with details and filters by ID, type, and price. |
| Use case / Epic | 1. Consume external services<br>2. Cancel an order |
