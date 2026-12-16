# Copilot Instructions

- Use Next.js functional components with arrow functions.  
- Write TypeScript types or interfaces for all component props.  
- Style with Tailwind CSS; avoid inline styles.  
- Keep components small, clean, and modular.  
- Add short, meaningful comments for logic that isn't obvious.  
- Prefer accessibility-first HTML (semantic elements and labeled inputs).

### General Principles

- Always use arrow functions for components and utilities in Next.js
- Use Next.js functional components with hooks (no class components)
- Prefer TypeScript with Next.js for type safety
- Add concise comments for non-trivial logic only
- Keep functions small and focused (single responsibility)
- Focus on reusable code and components
- Ensure all buttons offer clear visual feedback on hover and active states, as well as cursor changes to indicate interactivity

### Styling

- Style with Tailwind CSS classes exclusively
- Avoid inline styles unless absolutely necessary
- Use consistent spacing and color schemes
- Ensure responsive design (mobile-first approach)
- Maintain a consistent design language across all components and pages throughout the project
- Utilize lib.tsx to centralize and manage shared color theme and design tokens

### Next.js Patterns

- Use `useState` and `useEffect` hooks appropriately
- Implement proper TypeScript types for props and state
- Handle loading and error states explicitly
- Prefer composition over prop drilling
- All links should have descriptive text and open in a new tab if they lead to external sites
- Use `rel="noopener noreferrer"` for external links to improve security and performance

### Accessibility

- Include aria-labels for interactive elements
- Ensure keyboard navigation support
- Use semantic HTML elements
- Provide alt text for images
- Ensure the portfolio is responsive and accessible to all users

### Performance

- Memoize expensive calculations with `useMemo`
- Optimize re-renders with `useCallback` when needed
- Avoid inline function definitions in JSX when performance matters
- Use lazy loading for images and other heavy assets to improve initial load times


### Testing

- Write clear, descriptive test names
- Test user behavior, not implementation details
- Include edge cases and error scenarios

## Project-Specific Notes

- this will be a mostly text based application primarily meant to be viewed on mobile devices
- main functions for this app will be to provide the reader easy access to ambiance and music to enhance their reading experience by having apt background sounds and playlists
- support seamless playback controls for background music and ambiance, including play, pause, skip, and volume adjustments
- allow users to customize their reading experience by selecting preferred ambiance and music tracks
- for the earlier stages of this application we will utilize YouTube video and playlist links for the background music and ambiance tracks
- prioritize readability and legibility for small screens
- ensure touch-friendly interactions and navigation
- optimize performance for mobile devices with limited resources
- this will focus on creating an immersive reading experience with customizable ambiance and music for mobile users while maintaining a light and whimsical design that is associated with the overall theme of the application