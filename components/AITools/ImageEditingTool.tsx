import React, { useState } from 'react';
import { editImage } from '../../api';
import { fileToBase64 } from '../../utils';
import { useGlobal } from '../../GlobalContext';

const ImageEditingTool: React.FC = () => {
  const { setLoading, setLoadingMessage, setError } = useGlobal();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setEditedImageUrl(null); // Clear previous edit
      setError(null);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setError("Please upload a valid image file (PNG, JPG, JPEG).");
    }
  };

  const handleEditImage = async () => {
    if (!imageFile || !editPrompt.trim()) {
      setError("Please upload an image and enter an edit prompt.");
      return;
    }

    setEditedImageUrl(null);
    setLoading(true);
    setLoadingMessage("Editing image...");
    setError(null);

    try {
      const base64Data = await fileToBase64(imageFile);
      const mimeType = imageFile.type;
      const url = await editImage(base64Data, mimeType, editPrompt);
      if (url) {
        setEditedImageUrl(url);
      } else {
        setError("Failed to edit image.");
      }
    } catch (e: any) {
      console.error("Image editing error:", e);
      setError(`Image editing failed: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-100">Image Editing (Gemini Flash Image)</h3>
      <p className="text-gray-400">
        Upload an image and describe the changes you want to make using a text prompt.
      </p>

      {/* Image Upload */}
      <div>
        <label htmlFor="image-upload" className="block text-gray-300 text-sm font-medium mb-2">
          Upload Image
        </label>
        <input
          type="file"
          id="image-upload"
          accept="image/png, image/jpeg, image/jpg"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-300
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-purple-500 file:text-white
                     hover:file:bg-purple-600 transition-colors cursor-pointer"
          aria-label="Upload image for editing"
        />
        {imagePreview && (
          <div className="mt-4 flex flex-col items-center">
            <h4 className="text-lg font-semibold text-gray-100 mb-2">Original Image Preview</h4>
            <img src={imagePreview} alt="Original Preview" className="max-w-full h-auto rounded-lg shadow-md border border-gray-600" style={{ maxHeight: '300px' }} />
          </div>
        )}
      </div>

      {/* Edit Prompt */}
      <div>
        <label htmlFor="edit-prompt" className="block text-gray-300 text-sm font-medium mb-2">
          Edit Prompt
        </label>
        <textarea
          id="edit-prompt"
          className="w-full p-3 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-y min-h-[80px]"
          value={editPrompt}
          onChange={(e) => setEditPrompt(e.target.value)}
          placeholder="e.g., Add a retro filter, Remove the person in the background, Change the sky to a starry night"
          aria-label="Image edit prompt"
        ></textarea>
      </div>

      <button
        onClick={handleEditImage}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!imageFile || !editPrompt.trim()}
        aria-label="Edit image"
      >
        Edit Image
      </button>

      {editedImageUrl && (
        <div className="mt-8 text-center bg-gray-700 p-4 rounded-lg shadow-inner">
          <h4 className="text-xl font-semibold text-gray-100 mb-4">Edited Image</h4>
          <img
            src={editedImageUrl}
            alt="Edited by AI"
            className="max-w-full h-auto mx-auto rounded-lg shadow-md border border-gray-600"
            style={{ maxHeight: '500px' }}
          />
          <a
            href={editedImageUrl}
            download="edited-image.jpeg"
            className="mt-4 inline-block bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition-colors"
            aria-label="Download edited image"
          >
            Download Edited Image
          </a>
        </div>
      )}
    </div>
  );
};

export default ImageEditingTool;
