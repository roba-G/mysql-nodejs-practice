const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();

const connection = mysql.createConnection({
  host: "localhost",
  user: "myDBuser",
  password: "1234",
  database: "mydb",
});

connection.connect((err) => {
  if (err) console.log(err);
  else console.log("Connected to MySQL");
});

app.get("/install", (req, res) => {
  let products = `CREATE TABLE if not exists products(
        product_id int auto_increment, 
        product_url VARCHAR(255) not null,
        product_name VARCHAR(255) not null,
        PRIMARY KEY (product_id)
        )`;

  let description_table = `CREATE TABLE if not exists description_table(
        description_id int auto_increment,
        product_id int(11) not null,
        product_brief_description VARCHAR(255) not null,
        product_description  VARCHAR(255) not null,
        product_img   VARCHAR(255) not null,
        product_link   VARCHAR(255) not null,
        PRIMARY KEY (description_id),
        FOREIGN KEY (product_id) REFERENCES products (product_id)
        )`;
  let users = `CREATE TABLE if not exists users (
        user_id int auto_increment,
        user_name VARCHAR(255) not null,
        user_password VARCHAR(255) not null,
        PRIMARY KEY (user_id)
        )`;

  let product_prices = `CREATE TABLE if not exists product_prices (
        price_id int auto_increment,
        product_id int(11) not null,
        starting_price int not null,
        price_range  VARCHAR(255) not null,
        PRIMARY KEY (price_id),
        FOREIGN KEY (product_id) REFERENCES products (product_id))`;

  let orders_table = `CREATE TABLE if not exists orders_table(
         order_id int auto_increment,
        product_id int not null,
         user_id int not null,
        PRIMARY KEY (order_id),
        FOREIGN KEY (product_id) REFERENCES products (product_id),
        FOREIGN KEY (user_id) REFERENCES users (user_id))`;

  connection.query(products, (err, results, fields) => {
    if (err) console.log(`Error Found: ${err}`);
  });

  connection.query(description_table, (err, results, fields) => {
    if (err) console.log(`Error Found: ${err}`);
  });

  connection.query(users, (err, results, fields) => {
    if (err) console.log(`Error Found: ${err}`);
  });
  connection.query(product_prices, (err, results, fields) => {
    if (err) console.log(`Error Found: ${err}`);
  });
  connection.query(orders_table, (err, results, fields) => {
    if (err) console.log(`Error Found: ${err}`);
  });

  res.end("Tables Created");
  console.log("Tables Created");
});

// app.use(express.json())
app.use(express.urlencoded({ extended: true }));
// app.use(cors());

app.post("/add-product", (req, res) => {
  const {
    product_name,
    product_url,
    brief_desc,
    full_desc,
    product_img,
    product_link,
    starting_price,
    price_range,
    user_name,
    user_password,
  } = req.body;

  // 1. Insert into products table
  const sqlProduct = `INSERT INTO products (product_name, product_url) VALUES (?, ?)`;

  connection.query(
    sqlProduct,
    [product_name, product_url],
    (err, productResult) => {
      if (err) return res.send("Error inserting product: " + err);

      const productId = productResult.insertId;

      // 2. Insert into description_table
      const sqlDesc = `INSERT INTO description_table 
      (product_id, product_brief_description, product_description, product_img, product_link) 
      VALUES (?, ?, ?, ?, ?)`;

      connection.query(
        sqlDesc,
        [productId, brief_desc, full_desc, product_img, product_link],
        (err) => {
          if (err) return res.send("Error inserting description: " + err);

          // 3. Insert into product_prices
          const sqlPrice = `INSERT INTO product_prices (product_id, starting_price, price_range) VALUES (?, ?, ?)`;

          connection.query(
            sqlPrice,
            [productId, starting_price, price_range],
            (err) => {
              if (err) return res.send("Error inserting price: " + err);

              // 4. Insert user into 'users' table
              const sqlUser = `INSERT INTO users (user_name, user_password) VALUES (?, ?)`;

              connection.query(
                sqlUser,
                [user_name, user_password],
                (err, userResult) => {
                  if (err) return res.send("Error inserting user: " + err);

                  const userId = userResult.insertId;

                  // 5. Insert into orders_table
                  const sqlOrder = `INSERT INTO orders_table (product_id, user_id) VALUES (?, ?)`;

                  connection.query(sqlOrder, [productId, userId], (err) => {
                    if (err) return res.send("Error creating order: " + err);

                    res.send(
                      "✅ Product, description, price, user & order successfully saved!"
                    );
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});


app.listen(3000, () => {
  console.log("Server listening........");
});
