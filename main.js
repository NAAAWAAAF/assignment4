const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());

const FILE_PATH = './users.json';

const getUsers = () => {
    if (!fs.existsSync(FILE_PATH)) {
        fs.writeFileSync(FILE_PATH, JSON.stringify([]));
        return [];
    }
    const content = fs.readFileSync(FILE_PATH, 'utf-8');
    return JSON.parse(content || '[]');
};

const saveUsers = (users) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(users, null, 2));
};

app.post('/user', (req, res) => {
    const users = getUsers();
    const { name, age, email } = req.body;
    const id = Math.ceil(Math.random() * 10000); 

    if (users.some(u => u.email === email)) {
        return res.json({ message: "Email already exists." });
    }

    const newUser = { id, name, age, email };
    users.push(newUser);
    saveUsers(users);
    res.json({ message: "User added successfully." });
});

app.patch('/user/:id', (req, res) => {
    const users = getUsers();
    const { id } = req.params;
    const { name, age, email } = req.body;

    const user = users.find(u => u.id == id);
    if (!user) {
        return res.json({ message: "User ID not found." });
    }

    if (name) user.name = name;
    if (age) user.age = age;
    if (email) user.email = email;

    saveUsers(users);
    res.json({ message: "User updated successfully." });
});

app.delete(['/user', '/user/:id'], (req, res) => {
    const users = getUsers();
    const id = req.params.id || req.body.id;

    const initialLength = users.length;
    const filteredUsers = users.filter(u => u.id != id);

    if (filteredUsers.length === initialLength) {
        return res.json({ message: "User ID not found." });
    }

    saveUsers(filteredUsers);
    res.json({ message: "User deleted successfully." });
});

app.get('/user/getByName', (req, res) => {
    const users = getUsers();
    const { name } = req.query;
    const user = users.find(u => u.name == name);

    if (!user) {
        return res.json({ message: "User name not found." });
    }
    res.json(user);
});

app.get('/user/filter', (req, res) => {
    const users = getUsers();
    const { minAge } = req.query;
    
    const result = users.filter(u => u.age >= Number(minAge));
    
    if (result.length === 0) {
        return res.json({ message: "no user found" });
    }
    res.json(result);
});

app.get('/user/:id', (req, res) => {
    const users = getUsers();
    const { id } = req.params;
    const user = users.find(u => u.id == id);

    if (!user) {
        return res.json({ message: "User not found." });
    }
    res.json(user);
});

app.get('/user', (req, res) => {
    const users = getUsers();
    res.json(users);
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});