const app = require("./app.js");
const { PORT = 9090 } = process.env;

app.listen(PORT, '0.0.0.0', () => console.log(`Listening on ${PORT}...`));
