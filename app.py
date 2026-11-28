# -*- coding: utf-8 -*-
"""
TOEIC Reading Mastery - Web Application
Optimized for local practice and Render.com cloud deployment.
"""
import os
import json
from flask import Flask, render_template, jsonify, request, send_from_directory

app = Flask(__name__, static_folder='static', template_folder='templates')

# Load questions data
QUESTIONS_FILE = os.path.join(os.path.dirname(__file__), 'data', 'questions.json')
with open(QUESTIONS_FILE, 'r', encoding='utf-8') as f:
    UNITS_DATA = json.load(f)

# Load listening data
LISTENING_FILE = os.path.join(os.path.dirname(__file__), 'data', 'listening.json')
LISTENING_DATA = []
if os.path.exists(LISTENING_FILE):
    with open(LISTENING_FILE, 'r', encoding='utf-8') as f:
        LISTENING_DATA = json.load(f)

@app.route('/')
def index():
    return render_template('index.html', units=UNITS_DATA, listening=LISTENING_DATA)

@app.route('/api/units')
def get_units():
    summary = []
    for u in UNITS_DATA:
        summary.append({
            'unit_id': u['unit_id'],
            'title': u['title'],
            'description': u['description'],
            'total_questions': u['total_questions'],
            'page_start': u['page_start'],
            'page_end': u['page_end']
        })
    return jsonify(summary)

@app.route('/api/unit/<int:unit_id>')
def get_unit_details(unit_id):
    for u in UNITS_DATA:
        if u['unit_id'] == unit_id:
            return jsonify(u)
    return jsonify({'error': 'Unit not found'}), 404

@app.route('/api/listening')
def get_listening_tests():
    # Return list of listening sections without heavy full question payloads
    summary = []
    for t in LISTENING_DATA:
        summary.append({
            'test_id': str(t['test_id']),
            'title': t['title'],
            'part_num': t.get('part_num', ''),
            'part_name': t.get('part_name', ''),
            'total_questions': t.get('total_questions', len(t['questions']))
        })
    return jsonify(summary)

@app.route('/api/listening/test/<string:test_id>')
def get_listening_test(test_id):
    for t in LISTENING_DATA:
        if str(t['test_id']) == str(test_id):
            return jsonify(t)
    return jsonify({'error': 'Test not found'}), 404

@app.route('/healthz')
def health():
    return jsonify({'status': 'ok', 'app': 'toeic-reading-mastery'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"Server is running at: http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
