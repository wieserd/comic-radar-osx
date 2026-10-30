"""
Comic Radar OS - Primary Application Server Entrypoint.
Imports the modular FastAPI application from the server/ package.
"""
from server import app

if __name__ == "__main__":
    import uvicorn
    print("\n" + "=" * 60)
    print("🚀 COMIC BESTSELLER RADAR - FUTURISTIC BI WEB ENGINE")
    print("Access your local dashboard at: http://localhost:8000")
    print("=" * 60 + "\n")
    uvicorn.run("server:app", host="127.0.0.1", port=8000, reload=True)
