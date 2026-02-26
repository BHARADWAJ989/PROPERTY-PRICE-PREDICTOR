import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
import joblib
import os

def train():
    if not os.path.exists('data/land_prices_chennai_elite.csv'):
        print("Data not found. Run data_gen.py first.")
        return

    df = pd.read_csv('data/land_prices_chennai_elite.csv')
    
    X = df.drop('Price', axis=1)
    y = df['Price']
    
    # Preprocessing
    categorical_features = ['Location']
    numeric_features = ['Sqft', 'BHK', 'Age']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', 'passthrough', numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])
    
    # Model Pipeline
    model = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', RandomForestRegressor(n_estimators=100, random_state=42))
    ])
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training model...")
    model.fit(X_train, y_train)
    
    # Save the model
    if not os.path.exists('models'):
        os.makedirs('models')
    
    joblib.dump(model, 'models/land_price_model.pkl')
    print("Model trained and saved to models/land_price_model.pkl")
    
    # Score
    score = model.score(X_test, y_test)
    print(f"Model R^2 score: {score:.4f}")

if __name__ == "__main__":
    train()
