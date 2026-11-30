-- customers per country; "address" is the ISO code, so the map places the countries without a lookup
SELECT
  CASE c.COUNTRY
    WHEN 'Argentina' THEN 'AR' WHEN 'Austria' THEN 'AT' WHEN 'Belgium' THEN 'BE' WHEN 'Brazil' THEN 'BR'
    WHEN 'Canada' THEN 'CA' WHEN 'Denmark' THEN 'DK' WHEN 'Finland' THEN 'FI' WHEN 'France' THEN 'FR'
    WHEN 'Germany' THEN 'DE' WHEN 'Ireland' THEN 'IE' WHEN 'Italy' THEN 'IT' WHEN 'Mexico' THEN 'MX'
    WHEN 'Norway' THEN 'NO' WHEN 'Poland' THEN 'PL' WHEN 'Portugal' THEN 'PT' WHEN 'Spain' THEN 'ES'
    WHEN 'Sweden' THEN 'SE' WHEN 'Switzerland' THEN 'CH' WHEN 'UK' THEN 'GB' WHEN 'USA' THEN 'US'
    WHEN 'Venezuela' THEN 'VE' ELSE c.COUNTRY
  END AS "address",
  c.COUNTRY AS "Country",
  COUNT(*) AS "Customers",
  6 + 2 * COUNT(*) AS "radius"
FROM CUSTOMERS c
GROUP BY c.COUNTRY
ORDER BY c.COUNTRY
