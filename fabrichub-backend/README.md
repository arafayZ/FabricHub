# FabricHub Backend (Java 17 + Spring Boot 3)

FabricHub = B2C fabric reselling (proposal ke mutabiq): customer unstitched fabric ya stitched outfit (standard size ya
custom measurements) order karta hai; business owner / reseller ek dashboard se products, stock, orders, stitching aur profit manage karta hai.
Database: H2 file database (kuch install nahi karna).

## IntelliJ IDEA mein chalana
1. JDK 17 ya 21: File > Project Structure > SDK > Add SDK > Download JDK.
2. File > Open > **fabrichub-backend** folder (jis mein `pom.xml` hai) > Trust Project. Maven dependencies download hone dein.
3. **Purana database hata dein** (agar pehle backend chala chuke hain): backend band karein aur `fabrichub-backend/data/db` folder delete karein.
   (Proposal ke baad tables badal gaye hain; naya database pehli run par khud ban jata hai.)
4. `FabricHubApplication.java` > main ke saath green Run button.
5. Test: http://localhost:8080/api/products  (JSON aani chahiye).
6. Database dekhna: http://localhost:8080/h2-console , JDBC URL `jdbc:h2:file:./data/db/fabrichub;AUTO_SERVER=TRUE`, user `sa`, password khali.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| customer | customer@fabrichub.pk | customer123 |
| owner (seller role) | owner@fabrichub.pk | owner123 |

## Login
`POST /api/auth/login` ya `/api/auth/signup` ek `token` deta hai. Baqi requests mein header: `Authorization: Bearer <token>`.
Roles: `customer` aur `seller` (= business owner). Signup sirf customer banata hai.

## API
Errors hamesha `{"error": "message"}` aur sahi HTTP status ke saath aate hain.

| Method | URL | Kaun | Kaam |
|---|---|---|---|
| POST | /api/auth/signup | public | naya customer `{name,email,password}` |
| POST | /api/auth/login | public | `{role,email,password}` -> `{token,user}` |
| GET | /api/auth/me | login | current user |
| GET | /api/products | public | active products (cost price ke baghair) |
| GET | /images/{file} | public | product photo |
| POST | /api/orders | customer | order (neeche dekhein) |
| GET | /api/orders/mine | customer | order history |
| GET | /api/orders/track/{id} | public | `{id,status,hasStitching}` |
| GET | /api/wishlist, POST /api/wishlist/{productId}/toggle | customer | wishlist |
| GET | /api/owner/summary | owner | dashboard summary (sales, profit, pending, low stock) |
| GET | /api/owner/reports?days=30 | owner | sales & profit report (daily + per product) |
| GET | /api/owner/orders | owner | saare orders (stitching details ke saath) |
| PATCH | /api/owner/orders/{id}/advance | owner | status aage |
| GET | /api/owner/products | owner | saare products (cost, active ke saath) |
| POST | /api/owner/products | owner | naya product |
| PUT | /api/owner/products/{id} | owner | product edit |
| DELETE | /api/owner/products/{id} | owner | product remove |
| PATCH | /api/owner/products/{id}/stock | owner | `{stock}` |
| POST | /api/owner/products/{id}/image | owner | photo upload (multipart, field `file`) |
| POST | /api/owner/products/import-excel | owner | `data/products.xlsx` se import |

### Order body
```json
{ "name": "Amira", "phone": "+92 300 0000000", "address": "...", "city": "Karachi", "province": "Sindh",
  "pay": "Cash on delivery", "notes": "Please keep sleeves loose",
  "items": [
    { "productId": 1, "qty": 1, "stitched": false },
    { "productId": 2, "qty": 1, "stitched": true, "size": "M" },
    { "productId": 4, "qty": 1, "stitched": true, "size": "CUSTOM",
      "measurements": { "Shirt length": 40, "Chest": 38, "Waist": 32, "Hip": 40, "Shoulder": 15, "Sleeve length": 22, "Trouser length": 38 } }
  ] }
```
Custom measurements (inches): women = Shirt length, Chest, Waist, Hip, Shoulder, Sleeve length, Trouser length;
men = Kameez length, Chest, Waist, Shoulder, Sleeve length, Shalwar length.

Server ye sab khud karta hai: price = retail price + stitching charge (agar stitched), stock check aur ghatana (overselling nahi hoti),
shipping, aur measurements ko order ke saath save karna.
Status flow: Confirmed > Stitching (sirf stitched orders) > Dispatched > Delivered.

## Excel (bulk import)
`data/products.xlsx` ko products ek saath daalne ke liye use karein (pehli baar khud import hota hai). Roz ka kaam dashboard se hota hai.
Detail Excel ki "How to use" sheet mein hai. Dobara import maujooda products ka stock nahi badalta.

## Settings (`application.properties`)
- `fabrichub.jwt-secret`: asli use se pehle badlein (32+ characters).
- `fabrichub.free-shipping-from`, `fabrichub.shipping-fee`, `fabrichub.low-stock`.
- MySQL / PostgreSQL ke liye commented example file mein hai.
- `spring.h2.console.enabled=false` kar dein jab project live ho.

## Folder map
```
com.fabrichub
  config/    WebConfig, SecurityBeans, DataSeeder
  security/  JwtService, AuthInterceptor, @Roles, Role, AuthUser
  common/    ApiException, GlobalExceptionHandler
  storage/   FileStorage (data/images, photo upload)
  user/      User, AuthController
  product/   Product, ProductService, ProductController, OwnerProductController, Excel import
  order/     CustomerOrder, OrderLine, Measurements, OrderService, OrderController, OwnerOrderController
  report/    ReportController (summary + sales/profit report)
  wishlist/  WishlistItem, WishlistController
```
