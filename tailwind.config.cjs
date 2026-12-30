module.exports = {
  content: ['./index.html', './Index2.html', './app.js'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F5FF', blush: '#D8C8F0', peach: '#E9E0F7', sage: '#B8DEC9',
        charcoal: '#202A35', softwhite: '#FFFEFF', lavender: '#D6C3EE', butter: '#F0EDF8',
        forest: '#176B4D'
      },
      fontFamily: {
        display: ['Quicksand', 'Nunito', 'sans-serif'],
        body: ['Nunito', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 24px rgba(32, 42, 53, 0.06)',
        card: '0 10px 30px rgba(32, 42, 53, 0.08)',
        polaroid: '0 8px 20px rgba(32, 42, 53, 0.12)'
      }
    }
  },
  plugins: []
};
