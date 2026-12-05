# Folder Structure

```
SPOONLY
├── admin
│   ├── public
│   │   ├── favicon.png
│   │   └── logo.png
│   ├── src
│   │   ├── assets
│   │   │   ├── icons
│   │   │   │   └── .gitkeep
│   │   │   └── images
│   │   │       └── .gitkeep
│   │   ├── components
│   │   │   ├── common
│   │   │   │   ├── Loader.jsx
│   │   │   │   ├── ResourceList.jsx
│   │   │   │   └── StatCard.jsx
│   │   │   ├── forms
│   │   │   │   ├── FormInput.jsx
│   │   │   │   ├── ImageGallery.jsx
│   │   │   │   ├── ImageUpload.jsx
│   │   │   │   ├── ResourceForm.jsx
│   │   │   │   └── SettingsForm.jsx
│   │   │   ├── modals
│   │   │   │   └── ConfirmModal.jsx
│   │   │   ├── navbar
│   │   │   │   └── AdminNavbar.jsx
│   │   │   ├── sidebar
│   │   │   │   └── Sidebar.jsx
│   │   │   └── tables
│   │   │       └── DataTable.jsx
│   │   ├── context
│   │   │   └── AuthContext.jsx
│   │   ├── layouts
│   │   │   └── AdminLayout.jsx
│   │   ├── pages
│   │   │   ├── Blogs
│   │   │   │   ├── BlogCreate.jsx
│   │   │   │   ├── BlogEdit.jsx
│   │   │   │   └── BlogList.jsx
│   │   │   ├── Categories
│   │   │   │   ├── CategoryCreate.jsx
│   │   │   │   ├── CategoryEdit.jsx
│   │   │   │   └── CategoryList.jsx
│   │   │   ├── Contacts
│   │   │   │   ├── ContactDetails.jsx
│   │   │   │   └── ContactList.jsx
│   │   │   ├── Dashboard
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── Login
│   │   │   │   ├── ForgotPassword.jsx
│   │   │   │   ├── Login.jsx
│   │   │   │   └── ResetPassword.jsx
│   │   │   ├── Media
│   │   │   │   ├── MediaLibrary.jsx
│   │   │   │   └── MediaUpload.jsx
│   │   │   ├── Menus
│   │   │   │   ├── MenuCreate.jsx
│   │   │   │   ├── MenuEdit.jsx
│   │   │   │   └── MenuList.jsx
│   │   │   ├── Pages
│   │   │   │   ├── PageCreate.jsx
│   │   │   │   ├── PageEdit.jsx
│   │   │   │   └── PagesList.jsx
│   │   │   ├── Products
│   │   │   │   ├── ProductCreate.jsx
│   │   │   │   ├── ProductEdit.jsx
│   │   │   │   └── ProductList.jsx
│   │   │   ├── SEO
│   │   │   │   └── SEOSettings.jsx
│   │   │   ├── Settings
│   │   │   │   ├── ContactSettings.jsx
│   │   │   │   ├── GeneralSettings.jsx
│   │   │   │   ├── HomeSettings.jsx
│   │   │   │   ├── SocialSettings.jsx
│   │   │   │   └── ThemeSettings.jsx
│   │   │   ├── Team
│   │   │   │   ├── TeamCreate.jsx
│   │   │   │   ├── TeamEdit.jsx
│   │   │   │   └── TeamList.jsx
│   │   │   └── Testimonials
│   │   │       ├── TestimonialCreate.jsx
│   │   │       ├── TestimonialEdit.jsx
│   │   │       └── TestimonialList.jsx
│   │   ├── routes
│   │   │   └── ProtectedRoute.jsx
│   │   ├── services
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── blogService.js
│   │   │   ├── categoryService.js
│   │   │   ├── contactService.js
│   │   │   ├── mediaService.js
│   │   │   ├── menuService.js
│   │   │   ├── pageService.js
│   │   │   ├── productService.js
│   │   │   ├── seoService.js
│   │   │   ├── settingsService.js
│   │   │   ├── teamService.js
│   │   │   └── testimonialService.js
│   │   ├── styles
│   │   │   ├── admin.css
│   │   │   └── responsive.css
│   │   ├── utils
│   │   │   ├── constants.js
│   │   │   ├── helpers.js
│   │   │   ├── resources.js
│   │   │   └── theme.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend
│   ├── logs
│   │   └── .gitkeep
│   ├── src
│   │   ├── config
│   │   │   ├── database.js
│   │   │   └── environment.js
│   │   ├── controllers
│   │   │   ├── authController.js
│   │   │   ├── blogController.js
│   │   │   ├── categoryController.js
│   │   │   ├── contactController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── mediaController.js
│   │   │   ├── menuController.js
│   │   │   ├── pageController.js
│   │   │   ├── productController.js
│   │   │   ├── seoController.js
│   │   │   ├── settingsController.js
│   │   │   ├── teamController.js
│   │   │   └── testimonialController.js
│   │   ├── helpers
│   │   │   ├── passwordHelper.js
│   │   │   └── tokenHelper.js
│   │   ├── middleware
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorMiddleware.js
│   │   │   ├── uploadMiddleware.js
│   │   │   └── validationMiddleware.js
│   │   ├── models
│   │   │   ├── Admin.js
│   │   │   ├── BaseModel.js
│   │   │   ├── Blog.js
│   │   │   ├── Category.js
│   │   │   ├── Contact.js
│   │   │   ├── Media.js
│   │   │   ├── Menu.js
│   │   │   ├── Page.js
│   │   │   ├── Product.js
│   │   │   ├── Setting.js
│   │   │   ├── Team.js
│   │   │   └── Testimonial.js
│   │   ├── routes
│   │   │   ├── authRoutes.js
│   │   │   ├── blogRoutes.js
│   │   │   ├── categoryRoutes.js
│   │   │   ├── contactRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── mediaRoutes.js
│   │   │   ├── menuRoutes.js
│   │   │   ├── pageRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── seoRoutes.js
│   │   │   ├── settingsRoutes.js
│   │   │   ├── teamRoutes.js
│   │   │   └── testimonialRoutes.js
│   │   ├── services
│   │   │   ├── authService.js
│   │   │   ├── blogService.js
│   │   │   ├── emailService.js
│   │   │   ├── mediaService.js
│   │   │   └── productService.js
│   │   ├── utils
│   │   │   ├── crudFactory.js
│   │   │   ├── crudRoutes.js
│   │   │   ├── fileHandler.js
│   │   │   ├── responseHandler.js
│   │   │   ├── setupDatabase.js
│   │   │   └── slugGenerator.js
│   │   ├── validators
│   │   │   ├── authValidator.js
│   │   │   ├── blogValidator.js
│   │   │   ├── contactValidator.js
│   │   │   └── productValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads
│   │   ├── blogs
│   │   │   └── .gitkeep
│   │   ├── general
│   │   │   └── .gitkeep
│   │   ├── pages
│   │   │   └── .gitkeep
│   │   ├── products
│   │   │   └── .gitkeep
│   │   └── team
│   │       └── .gitkeep
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── database
│   ├── migrations
│   │   └── .gitkeep
│   ├── seeds
│   │   ├── adminSeed.sql
│   │   └── productSeed.sql
│   └── schema.sql
├── docs
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_DOCUMENTATION.md
│   ├── DEPLOYMENT.md
│   ├── FOLDER_STRUCTURE.md
│   ├── INSTALLATION.md
│   └── PROJECT_OVERVIEW.md
├── frontend
│   ├── public
│   │   ├── favicon.png
│   │   └── logo.png
│   ├── src
│   │   ├── animations
│   │   │   ├── gsap
│   │   │   │   ├── ScrollAnimations.js
│   │   │   │   └── TextAnimations.js
│   │   │   ├── smooth-scroll
│   │   │   │   └── LenisScroll.js
│   │   │   └── three
│   │   │       ├── HeroModel.jsx
│   │   │       ├── models.js
│   │   │       ├── Scene3D.jsx
│   │   │       └── ThreeCanvas.jsx
│   │   ├── assets
│   │   │   ├── fonts
│   │   │   │   └── .gitkeep
│   │   │   ├── images
│   │   │   │   └── .gitkeep
│   │   │   ├── models
│   │   │   │   └── .gitkeep
│   │   │   └── videos
│   │   │       └── .gitkeep
│   │   ├── components
│   │   │   ├── buttons
│   │   │   │   └── PrimaryButton.jsx
│   │   │   ├── cards
│   │   │   │   ├── BlogCard.jsx
│   │   │   │   └── ProductCard.jsx
│   │   │   ├── common
│   │   │   │   ├── CmsPage.jsx
│   │   │   │   ├── Container.jsx
│   │   │   │   ├── FloatingActions.jsx
│   │   │   │   ├── Gallery.jsx
│   │   │   │   ├── PageHero.jsx
│   │   │   │   ├── ScrollToTop.jsx
│   │   │   │   ├── SectionTitle.jsx
│   │   │   │   └── Tilt.jsx
│   │   │   ├── footer
│   │   │   │   └── Footer.jsx
│   │   │   ├── loader
│   │   │   │   ├── loaderState.js
│   │   │   │   └── Preloader.jsx
│   │   │   └── navbar
│   │   │       └── Navbar.jsx
│   │   ├── context
│   │   │   └── SiteContext.jsx
│   │   ├── hooks
│   │   │   ├── useBlogs.js
│   │   │   └── useProducts.js
│   │   ├── layouts
│   │   │   └── MainLayout.jsx
│   │   ├── pages
│   │   │   ├── About
│   │   │   │   └── About.jsx
│   │   │   ├── Blog
│   │   │   │   ├── Blog.jsx
│   │   │   │   └── BlogDetails.jsx
│   │   │   ├── Contact
│   │   │   │   └── Contact.jsx
│   │   │   ├── Home
│   │   │   │   └── Home.jsx
│   │   │   ├── NotFound
│   │   │   │   └── NotFound.jsx
│   │   │   ├── PrivacyPolicy
│   │   │   │   └── PrivacyPolicy.jsx
│   │   │   ├── Products
│   │   │   │   ├── ProductDetails.jsx
│   │   │   │   └── Products.jsx
│   │   │   └── Terms
│   │   │       └── Terms.jsx
│   │   ├── services
│   │   │   ├── api.js
│   │   │   ├── blogService.js
│   │   │   ├── contactService.js
│   │   │   ├── productService.js
│   │   │   └── settingsService.js
│   │   ├── styles
│   │   │   ├── global.css
│   │   │   ├── responsive.css
│   │   │   └── variables.css
│   │   ├── utils
│   │   │   ├── constants.js
│   │   │   ├── helpers.js
│   │   │   └── theme.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── package.json
└── README.md
```
