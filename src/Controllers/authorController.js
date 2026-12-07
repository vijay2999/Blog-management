const authorModel = require("../Models/authorModel")
const jwt = require("jsonwebtoken");
const { isValidEmail, isValidString, isValidPassword } = require("../validator/validator");
// const stringvalid =/[^(A-Z)]+[a-z]+(?:(?:|['_\. ])([a-z]*(\.\D)?[a-z])+)*$/


// function stringVerify(value) {
//     if (typeof value !== "string" || value.length == 0) {
//         return false
//     }
//     return true
// }

//--------------------------createAuthor api---------------------//

const createAuthor = async function (req, res) {

    try {
        let data = req.body;
        if (Object.keys(data).length == 0) {
            return res.status(400).send({ msg: "Please Enter details" });
        }
        let { fname, lname, title, email, password } = data;

        if (!fname) {
            return res.status(400).send({ msg: "fname is required" });
        }

        if (!lname) {
            return res.status(400).send({ msg: "lname is required" });
        }


        if (!isValidString(fname)) return res.status(400).send({ status: false, msg: "Please provide valid fname" })
        if (!isValidString(lname)) return res.status(400).send({ status: false, msg: "Please provide valid lname" })

        if (!title) {
            return res.status(400).send({ msg: "Title is required" });
        }

        let titles = ["Mr", "Mrs", "Miss"]
        if (!titles.includes(title)) return res.status(400).send({ status: false, msg: "Please provide the title in these options - Mr || Mrs || Miss" })


        if (!password) {
            return res.status(400).send({ msg: "Password is required" });
        }

        if (!isValidPassword(password)) return res.status(400).send({ status: false, msg: "Please provide valid password" })

        if (!email) {
            return res.status(400).send({ msg: "Email is required" })
        }
        if (!isValidEmail(email)) return res.status(400).send({ status: false, msg: "invalid emailid" })


        let emailinUse = await authorModel.findOne({ email: email })
        if (emailinUse) return res.status(400).send({ status: false, msg: "email already in use" })


        let authordata = await authorModel.create(data)
        return res.status(201).send({ status: true, data: authordata });
    }
    catch (err) {
        res.status(500).send({ error: err.message, status: false });
    }
}



//--------------login api (with intentional bugs for testing)---------------------//

const loginAuthor = async function (req, res) {
    try {
        // Bug 1: calling .toLowerCase() before checking if req.body.email exists (causes 500 crash when email is missing)
        const email = req.body.email.toLowerCase();
        const password = req.body.password;

        if (!email) {
            return res.status(400).send({ msg: "Email is not present" });
        }

        if (!password) {
            return res.status(400).send({ msg: "Password is not present" });
        }

        // Bug 2: wrong schema field name (`emailId` instead of `email` in authorModel)
        let author = await authorModel.findOne({ emailId: email, password: password });

        if (!author) {
            return res.status(404).send({ status: false, msg: "Email or Password is not corerct" });
        }

        let token = jwt.sign({ authorId: author._id }, "project1-room20-key");

        return res.status(200).send({ status: true, data: token });
    }
    catch (err) {
        return res.status(500).send({ status: false, msg: err.message });
    }
};



module.exports = { createAuthor, loginAuthor }