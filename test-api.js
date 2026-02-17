
import axios from 'axios';
import fs from 'fs';

const id = '9e79ce67-7ef8-4cf4-a3c4-f39d8b3216bb';
const url = `http://localhost:3001/courses/${id}`;

console.log(`Testing GET ${url}...`);

axios.get(url)
    .then(res => {
        console.log('Success:', res.status);
        const data = JSON.stringify(res.data, null, 2);
        console.log('Writing response to api_response.json');
        fs.writeFileSync('api_response.json', data);
    })
    .catch(err => {
        console.error('Error:', err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', JSON.stringify(err.response.data, null, 2));
        }
    });
