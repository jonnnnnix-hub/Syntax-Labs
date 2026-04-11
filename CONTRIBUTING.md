# Contributing to Syntax Labs

Thank you for your interest in contributing to Syntax Labs! We welcome contributions from the community.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Syntax_Labs.git
   cd Syntax_Labs
   ```
3. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Guidelines

### Code Style
- Use **TypeScript** with strict mode enabled
- Follow **ESLint** rules (run `yarn lint`)
- Use **Prettier** for formatting
- Write **descriptive commit messages**

### Backend (NestJS)
- Place new features in appropriate modules (`src/`)
- Write **unit tests** for services
- Write **E2E tests** for controllers
- Update **Swagger documentation** for new endpoints
- Follow **REST API best practices**

### Frontend (React Native)
- Use **functional components** with hooks
- Follow **React Native best practices**
- Keep components **small and focused**
- Use **TypeScript interfaces** for props
- Test on **iOS, Android, and Web**

## Testing

### Backend Tests
```bash
cd nodejs_space
yarn test          # Unit tests
yarn test:e2e      # E2E tests
yarn test:cov      # Coverage report
```

### Frontend Tests
```bash
cd react_native_space
yarn tsc --noEmit  # TypeScript check
yarn lint          # Linting
```

## Pull Request Process

1. **Update documentation** if you changed functionality
2. **Add tests** for new features
3. **Run all tests** and ensure they pass
4. **Update the README** if needed
5. **Submit your PR** with a clear description:
   - What does this PR do?
   - Why is this change needed?
   - What testing did you do?

### PR Title Format
```
[Feature] Add dark pools integration
[Fix] Resolve swipe animation bug on Android
[Docs] Update deployment guide
[Refactor] Optimize AI committee performance
```

## Code Review

- PRs require **at least 1 approval**
- Address **all review comments**
- Keep PRs **focused and small** (easier to review)
- Be **respectful and constructive**

## Reporting Bugs

Use GitHub Issues with this template:

```markdown
**Bug Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Screenshots**
If applicable

**Environment**
- Device: [e.g., iPhone 14 Pro]
- OS: [e.g., iOS 17.2]
- App Version: [e.g., 1.0.0]
```

## Feature Requests

Use GitHub Discussions for feature ideas:
- Describe the **use case**
- Explain **why** it's valuable
- Suggest **implementation** approach (optional)

## Community

- Be **kind and respectful**
- Help **others learn**
- **Ask questions** if unclear
- **Share knowledge**

## Questions?

Open a GitHub Discussion or reach out to the maintainers.

Thank you for contributing! 🚀
