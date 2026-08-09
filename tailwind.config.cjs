module.exports = {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Kanit', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace']
            },
            colors: {
                git: {
                    orange: '#F05032',
                    dark: '#181717',
                    gray: '#24292e',
                    light: '#f6f8fa',
                    branch: '#2b6cb0'
                }
            }
        }
    },
    plugins: []
};
