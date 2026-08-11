const http = require("http");
const connectDB = require("./db");
const User = require("./userModel");

connectDB();


const server = http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
res.setHeader("Access-Control-Allow-Headers", "Content-Type");

if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
}
    res.setHeader("Content-Type", "application/json");

    // Home Route
    if (req.method === "GET" && req.url === "/") {
        res.statusCode = 200;
        return res.end(JSON.stringify({
            message: "Server Running Successfully"
        }));
    }

    // Register Route
    if (req.method === "POST" && req.url === "/register") {

        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", async () => {

            try {

                const data = JSON.parse(body);
                   const existingUser = await User.findOne({ email: data.email });

        if (existingUser) {

            res.statusCode = 400;

            return res.end(JSON.stringify({
                success: false,
                message: "Email already registered"
            }));

        }
                const user = new User({
                    username: data.username,
                    email: data.email,
                    password: data.password
                });

                await user.save();

                res.statusCode = 201;

                res.end(JSON.stringify({
                    success: true,
                    message: "User Registered Successfully"
                }));

            } catch (error) {

                res.statusCode = 500;

                res.end(JSON.stringify({
                    success: false,
                    message: error.message
                }));

            }

        });

        return;
    }

    // Login Route
if (req.method === "POST" && req.url === "/login") {

    let body = "";

    req.on("data", (chunk) => {
        body += chunk.toString();
    });

    req.on("end", async () => {

        try {

            const data = JSON.parse(body);

            const user = await User.findOne({
                email: data.email
            });

            if (!user) {

                res.statusCode = 404;

                return res.end(JSON.stringify({
                    success: false,
                    message: "User not found"
                }));

            }

            if (user.password !== data.password) {

                res.statusCode = 401;

                return res.end(JSON.stringify({
                    success: false,
                    message: "Invalid Password"
                }));

            }

            res.statusCode = 200;

            res.end(JSON.stringify({
                success: true,
                message: "Login Successful"
            }));

        }
        catch (error) {

            res.statusCode = 500;

            res.end(JSON.stringify({
                success: false,
                message: error.message
            }));

        }

    });

    return;
}

    res.statusCode = 404;

    res.end(JSON.stringify({
        message: "Route Not Found"
    }));

});

server.listen(3000, () => {
    console.log("Server Started at Port 3000");
});