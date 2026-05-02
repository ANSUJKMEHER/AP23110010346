const LOG_API = "http://20.207.122.201/evaluation-service/logs";

const Log = async (stack, level, pkg, message, token) => {
  try {
    const res = await fetch(LOG_API, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        stack,
        level,
        package: pkg,
        message
      })
    });
    
    // Check if the request failed
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const data = await res.json();
    console.log("LOG:", data);
  } catch (err) {
    console.error("Log failed:", err.message);
  }
};

module.exports = Log;
