import axios from "axios";

export default axios.create({
    baseURL: 'https://kinopoiskapiunofficial.tech/api/v2.2',
    headers: {
        'X-API-KEY': '74d66e28-29f3-4523-b221-913844bb5813', 
        'Content-Type': 'application/json',
    },
});