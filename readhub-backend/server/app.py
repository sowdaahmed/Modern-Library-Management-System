from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

# Using PyMySQL
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://username:password@localhost/readhub'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

@app.route('/')
def home():
    return "ReadHub Backend is running!"

if __name__ == '__main__':
    app.run(debug=True)
