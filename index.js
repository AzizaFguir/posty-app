import express from 'express';
import fs from 'fs';
import path from 'path';
import { marked } from 'marked';
import multer from 'multer';

const app = express();
const PORT = 3000;
const postsDir = path.join(process.cwd(), 'posts');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// List all posts
app.get('/', (req, res) => {
  fs.readdir(postsDir, (err, files) => {
    if (err) return res.status(500).send('Error reading posts');
    const mdFiles = files.filter(f => f.endsWith('.md'));
    let list = '<h1>Markdown Blog</h1><ul>';
    mdFiles.forEach(f => {
      const name = path.basename(f, '.md');
      list += `<li><a href="/post/${encodeURIComponent(name)}">${name}</a></li>`;
    });
    list += '</ul>';
    list += `<a href="/new">Add New Post</a>`;
    res.send(list);
  });
});

// Render a post
app.get('/post/:name', (req, res) => {
  const file = path.join(postsDir, req.params.name + '.md');
  fs.readFile(file, 'utf8', (err, data) => {
    if (err) return res.status(404).send('Post not found');
    const html = marked.parse(data);
    res.send(`<a href="/">&larr; Back</a><hr>${html}`);
  });
});

// Show form to add new post
app.get('/new', (req, res) => {
  res.send(`
    <h1>New Post</h1>
    <form method="POST" action="/new">
      <input name="title" placeholder="Title" required><br>
      <textarea name="content" rows="10" cols="40" placeholder="Markdown content" required></textarea><br>
      <button type="submit">Add Post</button>
    </form>
    <a href="/">&larr; Back</a>
  `);
});

// Handle new post submission
app.post('/new', (req, res) => {
  const title = req.body.title.replace(/[^a-z0-9\-_]/gi, '_');
  const content = req.body.content;
  if (!title || !content) return res.status(400).send('Missing title or content');
  const file = path.join(postsDir, title + '.md');
  fs.writeFile(file, content, err => {
    if (err) return res.status(500).send('Error saving post');
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
