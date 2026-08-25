#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json

app = Flask(__name__)
CORS(app)

# ============================================
# AI API Proxies
# ============================================

@app.route('/api/gemini', methods=['POST'])
def gemini():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            f'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={api_key}',
            json={
                'contents': [{'parts': [{'text': prompt}]}],
                'generationConfig': {'temperature': temperature}
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'candidates' in result and len(result['candidates']) > 0:
            text = result['candidates'][0]['content']['parts'][0]['text']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/claude', methods=['POST'])
def claude():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            'https://api.anthropic.com/v1/messages',
            headers={
                'x-api-key': api_key,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json'
            },
            json={
                'model': 'claude-3-sonnet-20240229',
                'max_tokens': 1024,
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': temperature
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'content' in result and len(result['content']) > 0:
            text = result['content'][0]['text']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/openai', methods=['POST'])
def openai():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            'https://api.openai.com/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            json={
                'model': 'gpt-3.5-turbo',
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': temperature,
                'max_tokens': 1024
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'choices' in result and len(result['choices']) > 0:
            text = result['choices'][0]['message']['content']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/deepseek', methods=['POST'])
def deepseek():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            'https://api.deepseek.com/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            json={
                'model': 'deepseek-chat',
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': temperature
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'choices' in result and len(result['choices']) > 0:
            text = result['choices'][0]['message']['content']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/grok', methods=['POST'])
def grok():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            'https://api.x.ai/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            json={
                'model': 'grok-beta',
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': temperature
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'choices' in result and len(result['choices']) > 0:
            text = result['choices'][0]['message']['content']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/kimi', methods=['POST'])
def kimi():
    try:
        data = request.json
        api_key = data.get('api_key')
        prompt = data.get('prompt')
        temperature = data.get('temperature', 0.7)
        
        if not api_key or not prompt:
            return jsonify({'error': 'Missing api_key or prompt'}), 400
        
        response = requests.post(
            'https://api.moonshot.cn/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            json={
                'model': 'moonshot-v1-8k',
                'messages': [{'role': 'user', 'content': prompt}],
                'temperature': temperature
            },
            timeout=30
        )
        
        if response.status_code != 200:
            return jsonify({'error': response.text}), response.status_code
        
        result = response.json()
        
        if 'choices' in result and len(result['choices']) > 0:
            text = result['choices'][0]['message']['content']
            return jsonify({'response': text})
        else:
            return jsonify({'error': 'Invalid response format'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Gauyav API Server is running'})

if __name__ == '__main__':
    print('🚀 Gauyav API Server starting on http://localhost:5000')
    print('Available endpoints:')
    print('  POST /api/gemini   - Gemini API proxy')
    print('  POST /api/claude   - Claude API proxy')
    print('  POST /api/openai   - OpenAI API proxy')
    print('  POST /api/deepseek - DeepSeek API proxy')
    print('  POST /api/grok     - Grok API proxy')
    print('  POST /api/kimi     - Kimi API proxy')
    print('  GET  /api/health   - Health check')
    
    app.run(debug=True, host='0.0.0.0', port=5000)
