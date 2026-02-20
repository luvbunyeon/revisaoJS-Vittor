import mysql from "mysql2/promise";

export const conexao = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "root",
    database: "escola",
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
})
