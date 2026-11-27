
export function healthCheck(req, res) {
    res.json({
        ok: true,
        service: "placement-automation-api",
        message: "API is running successfully"
    });
}
