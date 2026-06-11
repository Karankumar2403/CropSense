"""
CropSense - Plant Disease Detection Model Training
This script is a reference implementation showing how the CNN classifier is trained
on the PlantVillage dataset using Transfer Learning (MobileNetV2) and Data Augmentation.
"""

import os
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau

# 1. Configuration
DATASET_DIR = "dataset/PlantVillage"  # Path to PlantVillage dataset
IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
NUM_CLASSES = 38  # PlantVillage dataset has 38 classes (healthy and diseased)
EPOCHS = 20

def build_model(num_classes):
    # Load MobileNetV2 pre-trained on ImageNet without top classification layer
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(IMAGE_SIZE[0], IMAGE_SIZE[1], 3),
        include_top=False,
        weights='imagenet'
    )
    
    # Freeze the base model layers
    base_model.trainable = False
    
    # Add custom head
    model = models.Sequential([
        base_model,
        layers.GlobalAveragePooling2D(),
        layers.Dense(512, activation='relu'),
        layers.Dropout(0.3),
        layers.Dense(num_classes, activation='softmax')
    ])
    
    return model

def train():
    print("Initializing Data Generators with Augmentation...")
    # Data Augmentation for training dataset
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        fill_mode='nearest',
        validation_split=0.2  # 80-20 train/validation split
    )

    # Load Train & Validation flows
    train_generator = train_datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training'
    )

    validation_generator = train_datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation'
    )

    # 2. Build the Model
    model = build_model(num_classes=NUM_CLASSES)
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    model.summary()

    # 3. Callbacks
    callbacks = [
        ModelCheckpoint('plant_disease_model.keras', save_best_only=True, monitor='val_accuracy', mode='max'),
        EarlyStopping(patience=5, restore_best_weights=True, monitor='val_loss'),
        ReduceLROnPlateau(factor=0.2, patience=3, min_lr=1e-6, monitor='val_loss')
    ]

    # 4. Training (Transfer Learning Phase)
    print("Starting training phase 1 (Transfer Learning)...")
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=validation_generator,
        callbacks=callbacks
    )

    # 5. Fine-Tuning Phase (Optional - Unfreeze some layers of base model)
    print("Fine-tuning base model layers...")
    base_model = model.layers[0]
    base_model.trainable = True
    
    # Freeze all layers up to 100
    for layer in base_model.layers[:100]:
        layer.trainable = False
        
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),  # Lower learning rate for fine-tuning
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    print("Starting fine-tuning...")
    history_fine = model.fit(
        train_generator,
        epochs=10,
        validation_data=validation_generator,
        callbacks=callbacks
    )

    print("Training finished! Model saved to 'plant_disease_model.keras'")

if __name__ == "__main__":
    # In live app execution, training is pre-done. This script is runnable locally
    # once a user downloads the PlantVillage dataset.
    print("To run this training, make sure the PlantVillage dataset is placed in 'dataset/PlantVillage'")
    # train()
