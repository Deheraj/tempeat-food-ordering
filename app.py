from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__)


BOT_REPLIES = {
    "delivery": "Delivery usually takes 20 to 30 minutes. Pickup orders are usually ready faster.",
    "payment": "This system supports cash on delivery, card payment, and online wallet choices.",
    "refund": "Orders can be cancelled before preparation starts. For refunds, support needs the order number and payment method.",
    "promo": "Use promo code STUDENT15 in checkout to apply a 15% student discount.",
    "menu": "Use the search bar, category filters, and sort dropdown to find meals, snacks, drinks, or healthy options.",
    "track": "After placing an order, the tracking preview shows placed, preparing, ready, and delivered status.",
}


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/styles.css")
def styles():
    return send_from_directory(".", "styles.css")


@app.route("/script.js")
def script():
    return send_from_directory(".", "script.js")


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    question = data.get("question", "").lower()

    if "delivery" in question or "time" in question:
        reply = BOT_REPLIES["delivery"]
    elif "payment" in question or "pay" in question:
        reply = BOT_REPLIES["payment"]
    elif "refund" in question or "cancel" in question:
        reply = BOT_REPLIES["refund"]
    elif "promo" in question or "discount" in question or "code" in question:
        reply = BOT_REPLIES["promo"]
    elif "menu" in question or "food" in question:
        reply = BOT_REPLIES["menu"]
    elif "order" in question or "track" in question:
        reply = BOT_REPLIES["track"]
    else:
        reply = "I can help with delivery time, payment, refunds, promo codes, menu items, and order tracking."

    return jsonify({"reply": reply})


@app.route("/api/order", methods=["POST"])
def create_order():
    data = request.get_json(silent=True) or {}
    items = data.get("items", [])
    delivery_option = data.get("deliveryOption", "delivery")

    if not items:
        return jsonify({"success": False, "message": "Please add at least one item before placing an order."}), 400

    return jsonify(
        {
            "success": True,
            "message": "Order placed successfully through the Python backend.",
            "orderId": "TE-1001",
            "deliveryOption": delivery_option,
        }
    )


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
