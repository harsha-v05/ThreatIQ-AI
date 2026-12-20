from model_service import predict_message


test_messages = [

    # English
    "Your bank account will be blocked. Update your KYC immediately.",

    "Hello, are we meeting at college tomorrow?",

    # Kannada
    "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ತಕ್ಷಣವೇ ನವೀಕರಿಸಿ. ಇಲ್ಲದಿದ್ದರೆ ಖಾತೆ ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ.",

    "ನಾಳೆ ಕಾಲೇಜಿನಲ್ಲಿ ಭೇಟಿಯಾಗೋಣ.",

    # Tamil
    "உங்கள் வங்கி கணக்கு முடக்கப்படும். உடனே KYC புதுப்பிக்கவும்.",

    "நாளை கல்லூரியில் சந்திப்போம்."
]


for message in test_messages:

    print("\n--------------------------------")

    print("MESSAGE:", message)

    result = predict_message(message)

    print("PREDICTION:", result["prediction"])

    print("CONFIDENCE:", result["confidence"], "%")

    print("CLASS PROBABILITIES:", result["class_probabilities"])