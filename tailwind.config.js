module.exports = {
  content: ['./Index2.html', './app.js'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF9F2', blush: '#F7C5CC', peach: '#FFD8B1', sage: '#B8D8BA',
        charcoal: '#3A3238', softwhite: '#FFFDFA', lavender: '#E2D4F0', butter: '#FFF1B5'
      },
      fontFamily: {
        display: ['Quicksand', 'Nunito', 'sans-serif'],
        body: ['Nunito', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 24px rgba(58, 50, 56, 0.06)',
        card: '0 10px 30px rgba(58, 50, 56, 0.08)',
        polaroid: '0 8px 20px rgba(58, 50, 56, 0.12)'
      }
    }
  },
  plugins: []
};
