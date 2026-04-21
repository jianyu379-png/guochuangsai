"""本地运行脚本。

运行：python run.py
"""
from app.main import app


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
