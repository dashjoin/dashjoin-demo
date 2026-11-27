-- a write query: orders more units of a product
UPDATE PRODUCTS SET UNITS_ON_ORDER = UNITS_ON_ORDER + ${amount} WHERE PRODUCT_ID = ${product}
