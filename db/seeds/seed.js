const format = require("pg-format");
const db = require("../connection");

const seed = ({ itemData, userData, favouritesData, recentData, basketData }) => {
  return db
    .query(`DROP TABLE IF EXISTS favourites cascade;`)
    .then(() => {
      return db.query(`DROP TABLE IF EXISTS baskets cascade;`);
    })
    .then(() => {
      return db.query(`DROP TABLE IF EXISTS recent_items cascade;`);
    })
    .then(() => {
      return db.query(`DROP TABLE IF EXISTS users;`);
    })
    .then(() => {
      return db.query(`DROP TABLE IF EXISTS clothes;`);
    })
    .then(() => {
      const clothesTablePromise = db.query(
        `
        CREATE TABLE clothes (
            clothes_id SERIAL PRIMARY KEY,
            title VARCHAR NOT NULL,
            price MONEY NOT NULL,
            color VARCHAR NOT NULL,
            category VARCHAR NOT NULL,
            brand VARCHAR NOT NULL,
            gender VARCHAR NOT NULL,
            item_img_url VARCHAR NOT NULL,
            style VARCHAR,
            pattern VARCHAR,
            fitting VARCHAR,
            fabric VARCHAR
        );
        `
      );

      const usersTablePromise = db.query(
        `
        CREATE TABLE users (
            uid VARCHAR PRIMARY KEY NOT NULL,
            username VARCHAR NOT NULL,
            firstname VARCHAR NOT NULL,
            preferences VARCHAR NOT NULL
        );
        `
      );

      return Promise.all([clothesTablePromise, usersTablePromise]);
    })
    .then(() => {
      return db.query(`
        CREATE TABLE favourites (
          favourite_id SERIAL PRIMARY KEY,
          clothes_id INT NOT NULL REFERENCES clothes(clothes_id),
          uid VARCHAR NOT NULL REFERENCES users(uid)
        );
      `);
    })
    .then(() => {
      return db.query(`
        CREATE TABLE baskets (
          basket_id SERIAL PRIMARY KEY,
          basket_count INT DEFAULT 1,
          clothes_id INT NOT NULL REFERENCES clothes(clothes_id),
          uid VARCHAR NOT NULL REFERENCES users(uid)
        );
      `);
    })
    .then(() => {
      return db.query(`
        CREATE TABLE recent_items (
          recent_id SERIAL PRIMARY KEY,
          clothes_id INT NOT NULL REFERENCES clothes(clothes_id),
          uid VARCHAR NOT NULL REFERENCES users(uid),
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
    })
    .then(() => {
      if (!itemData || itemData.length === 0) {
        console.log("⚠️ No clothes data to insert");
        return Promise.resolve();
      }
      const insertClothesData = format(
        `
        INSERT INTO clothes (title, price, color, category, brand, gender, item_img_url, style, pattern, fitting, fabric)
        VALUES %L
        `,
        itemData.map(
          ({ title, price, color, category, brand, gender, item_img_url, style, pattern, fitting, fabric }) => [
            title,
            price,
            color,
            category,
            brand,
            gender,
            item_img_url,
            style,
            pattern,
            fitting,
            fabric
          ]
        )
      );
      return db.query(insertClothesData);
    })
    .then(() => {
      if (!userData || userData.length === 0) {
        console.log("⚠️ No users data to insert");
        return Promise.resolve();
      }
      const insertUsersData = format(
        `
        INSERT INTO users (uid, username, firstname, preferences)
        VALUES %L
        `,
        userData.map(({ uid, username, firstname, preferences }) => [
          uid,
          username,
          firstname,
          preferences,
        ])
      );
      return db.query(insertUsersData);
    })
    .then(() => {
      if (!favouritesData || favouritesData.length === 0) {
        console.log("⚠️ No favourites data to insert (skipping)");
        return Promise.resolve();
      }
      const insertFavouritesData = format(
        `
        INSERT INTO favourites (uid, clothes_id)
        VALUES %L
        `,
        favouritesData.map(({ uid, clothes_id }) => [uid, clothes_id])
      );
      return db.query(insertFavouritesData);
    })
    .then(() => {
      if (!recentData || recentData.length === 0) {
        console.log("⚠️ No recent items data to insert (skipping)");
        return Promise.resolve();
      }
      const insertRecentData = format(
        `
        INSERT INTO recent_items (uid, clothes_id)
        VALUES %L
        `,
        recentData.map(({ uid, clothes_id }) => [uid, clothes_id])
      );
      return db.query(insertRecentData);
    })
    .then(() => {
      if (!basketData || basketData.length === 0) {
        console.log("⚠️ No basket data to insert (skipping)");
        return Promise.resolve();
      }
      const insertBasketData = format(
        `
        INSERT INTO baskets (basket_count, uid, clothes_id)
        VALUES %L
        `,
        basketData.map(({ basket_count, uid, clothes_id }) => [basket_count, uid, clothes_id])
      );
      return db.query(insertBasketData);
    })
    .then(() => {
      console.log("✅ Database seeded successfully!");
    });
};

module.exports = seed;