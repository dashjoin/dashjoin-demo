-- revenue per month and category of one year, optionally of one ship country ('' = all)
SELECT
  c.CATEGORY_NAME AS "Category",
  LEFT(CAST(o.ORDER_DATE AS VARCHAR), 7) AS "Month",
  ROUND(SUM(d.UNIT_PRICE * d.QUANTITY * (1 - d.DISCOUNT))) AS "Revenue"
FROM ORDERS o
JOIN ORDER_DETAILS d ON d.ORDER_ID = o.ORDER_ID
JOIN PRODUCTS p ON p.PRODUCT_ID = d.PRODUCT_ID
JOIN CATEGORIES c ON c.CATEGORY_ID = p.CATEGORY_ID
WHERE YEAR(o.ORDER_DATE) = ${year} AND (${country} = '' OR o.SHIP_COUNTRY = ${country})
GROUP BY c.CATEGORY_NAME, LEFT(CAST(o.ORDER_DATE AS VARCHAR), 7)
ORDER BY 2, 1
