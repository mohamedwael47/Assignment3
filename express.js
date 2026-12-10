//Part 1
/*Q1
1) The event loop is what checks if the call stack is empty
and if it is it runs the next callback from the queue.
 That is how Node handles async code on one thread

2) Libuv is a C library inside Node that does the real async work
 the event loop the thread pool and async I/O

3) Node hands the async work to libuv and does not wait When it finishes the callback
 goes to the queue and the event loop runs it

4) The call stack runs the code now, the event queue holds the finished callbacks
 and the event loop moves them from the queue to the stack

5) It is a group of threads 4 by default that libuv uses for file system
 crypto and DNS Its size is set by UV_THREADPOOL_SIZE.

6) Blocking code stops the event loop until it finishes
 Non-blocking code hands the work off and keeps the loop free

*/

// PART 2
const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
app.use(express.json());

app.post("/user", (req, res, next) => {
  const reedFile = fs.readFile(
    path.resolve("users.json"),
    { encoding: "utf-8" },
    (err, data) => {
      if (err) {
        return res.json({ Msg: "Eroor reading file" });
      }
      const dataParse = JSON.parse(data);
      const result = dataParse.find((user) => {
        return req.body.gmail === user.gmail;
      });
      if (!result) {
        let maxId = 0;
        dataParse.forEach((user) => {
          if (user.id > maxId) maxId = user.id;
        });
        const newId = maxId + 1;
        dataParse.push({ ...req.body, id: newId });
        const stringifyDataParse = JSON.stringify(dataParse, null, 2);
        const writeDataNew = fs.writeFile(
          path.resolve("users.json"),
          stringifyDataParse,
          (err) => {
            if (err) {
              return res.json({ msg: "Error saving user" });
            }
            res.json({ message: "User Adedd Successfuly" });
          },
        );
      } else {
        res.json({ message: "Email Already Exist" });
      }
    },
  );
});
app.patch("/user/:userId", (req, res, next) => {
  console.log(req.params.userId);
  const readFile = fs.readFile(path.resolve("users.json"), (err, data) => {
    const dataParse = JSON.parse(data);
    const result = dataParse.find((user) => {
      return user.id === Number(req.params.userId);
    });
    if (result) {
      if (req.body.name !== undefined) result.name = req.body.name;
      if (req.body.age !== undefined) result.age = req.body.age;
      if (req.body.gmail !== undefined) result.gmail = req.body.gmail;
      const stringifyData = JSON.stringify(dataParse, null, 2);
      const writeFile = fs.writeFile(
        path.resolve("users.json"),
        stringifyData,
        (err) => {
          if (err) {
            return res.json({ msg: "error while write data" });
          }
          res.json({ message: `user update successfully.` });
        },
      );
    } else {
      return res.json({ message: "User Id Not Found" });
    }
  });
});
app.delete("/user{/:userId}", (req, res, next) => {
  const readFile = fs.readFile(path.resolve("users.json"), (err, data) => {
    if (err) {
      return res.json({ msg: "error while reading file" });
    }
    const body = req.body || {};
    const parsDate = JSON.parse(data);
    const id = Number(req.params.userId ?? body.id);
    const NewData = parsDate.filter((user) => {
      return user.id !== id;
    });
    if (parsDate.length === NewData.length) {
      return res.json({ message: "User Not Found" });
    }
    const stringify = JSON.stringify(NewData, null, 2);
    fs.writeFile(path.resolve("users.json"), stringify, (err) => {
      if (err) {
        return res.json({ msg: "error while write data" });
      }
      res.json({ message: "user Delete successfully." });
    });
  });
});
app.get("/user/getByName", (req, res, next) => {
  console.log(req.query);
  console.log(req.query.name);
  const readFile = fs.readFile(path.resolve("users.json"), (err, data) => {
    if (err) {
      return res.json({ msg: "Error While Reading Data" });
    }
    const dataParse = JSON.parse(data);
    const result = dataParse.find((user) => {
      return user.name === req.query.name;
    });
    if (result) {
      res.json(result);
    } else {
      res.json({ message: "User Name Not Found" });
    }
  });
});
app.get("/user", (req, res, next) => {
  // res.sendFile(path.resolve("users.json"));
  fs.readFile(path.resolve("users.json"), (err, data) => {
    if (err) {
      return res.json({ msg: "Error While Reading Data" });
    }
    const dataParse = JSON.parse(data);
    res.json(dataParse);
  });
});
app.get("/user/filter", (req, res, next) => {
  console.log(req.query);
  const readFile = fs.readFile(path.resolve("users.json"), (err, data) => {
    if (err) {
      return res.json({ msg: "err while reading data" });
    }
    const dataParse = JSON.parse(data);
    const result = dataParse.filter((user) => {
      return user.age >= Number(req.query.minAge);
    });

    if (result.length === 0) {
      res.json({ message: "No User Found" });
    } else {
      res.json(result);
    }
  });
});
app.get("/user/:id", (req, res, next) => {
  console.log(req.params.id);
  fs.readFile(path.resolve("users.json"), (err, data) => {
    if (err) {
      return res.json({ msg: "Error while reading data" });
    }
    const dataParse = JSON.parse(data);
    const result = dataParse.find((user) => {
      return user.id === Number(req.params.id);
    });
    if (result) {
      res.json(result);
    } else {
      res.status(404).json({ message: "user not found" });
    }
  });
});
app.listen(4000, () => {
  console.log("server is runinng");
});
