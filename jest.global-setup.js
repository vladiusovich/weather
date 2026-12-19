// Pin the timezone so date tests do not depend on the machine they run on.
module.exports = () => {
    process.env.TZ = "Asia/Tbilisi"; // UTC+4, no DST
};
