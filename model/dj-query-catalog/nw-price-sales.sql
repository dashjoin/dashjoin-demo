-- per product: list price, units sold and revenue (for the price vs. sales bubble chart)
SELECT
  p.PRODUCT_ID AS "id",
  p.PRODUCT_NAME AS "Product",
  c.CATEGORY_NAME AS "Category",
  p.UNIT_PRICE AS "Price",
  SUM(d.QUANTITY) AS "Units",
  ROUND(SUM(d.UNIT_PRICE * d.QUANTITY * (1 - d.DISCOUNT))) AS "Revenue"
FROM PRODUCTS p
JOIN CATEGORIES c ON c.CATEGORY_ID = p.CATEGORY_ID
JOIN ORDER_DETAILS d ON d.PRODUCT_ID = p.PRODUCT_ID
GROUP BY p.PRODUCT_ID, p.PRODUCT_NAME, c.CATEGORY_NAME, p.UNIT_PRICE
ORDER BY "Revenue" DESC
