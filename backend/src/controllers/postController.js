const { Post, User, Company, Job, PostLike, PostComment } = require('../models');

const getPosts = async (req, res) => {
  try {
    const { postType = 'all', page = 1, limit = 15 } = req.query;

    const where = { status: 'active' };
    if (postType !== 'all') {
      where.postType = postType;
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows: posts } = await Post.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'avatar', 'headline', 'role', 'location', 'isOpenToWork'],
          include: [
            {
              model: Company,
              as: 'companyProfile',
              attributes: ['id', 'companyName', 'logo', 'verified'],
            },
          ],
        },
        {
          model: Job,
          as: 'linkedJob',
          attributes: ['id', 'title', 'companyName', 'district', 'jobType', 'salaryMin', 'salaryMax'],
        },
        {
          model: PostComment,
          as: 'comments',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'avatar', 'headline', 'role'],
            },
          ],
          order: [['createdAt', 'ASC']],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit, 10),
      offset,
    });

    // Check likes for current user if logged in
    let userLikedPostIds = new Set();
    if (req.user) {
      const likes = await PostLike.findAll({
        where: { userId: req.user.id },
        attributes: ['postId'],
      });
      userLikedPostIds = new Set(likes.map((l) => l.postId));
    }

    const transformedPosts = posts.map((p) => {
      const json = p.toJSON();
      json.hasLiked = userLikedPostIds.has(p.id);
      return json;
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
      posts: transformedPosts,
    });
  } catch (error) {
    console.error('[GET POSTS ERROR]', error);
    res.status(500).json({ success: false, message: 'Gagal memuat feed.', error: error.message });
  }
};

const createPost = async (req, res) => {
  try {
    const { content, postType, title, tags, linkedJobId } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Konten postingan tidak boleh kosong.' });
    }

    let resolvedType = postType || 'general';
    // If user is a job seeker and posted Open to work
    if (req.user.role === 'user' && resolvedType === 'open_to_work') {
      req.user.isOpenToWork = true;
      await req.user.save();
    }

    const newPost = await Post.create({
      userId: req.user.id,
      postType: resolvedType,
      title: title || null,
      content: content.trim(),
      tags: tags || null,
      linkedJobId: linkedJobId || null,
      status: 'active',
      likesCount: 0,
      commentsCount: 0,
    });

    const fullPost = await Post.findByPk(newPost.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'avatar', 'headline', 'role', 'location', 'isOpenToWork'],
          include: [{ model: Company, as: 'companyProfile' }],
        },
        {
          model: Job,
          as: 'linkedJob',
        },
        {
          model: PostComment,
          as: 'comments',
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Postingan berhasil dibagikan ke Beranda!',
      post: fullPost,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Postingan tidak ditemukan.' });
    }

    const existingLike = await PostLike.findOne({
      where: { postId: post.id, userId: req.user.id },
    });

    let liked = false;
    if (existingLike) {
      await existingLike.destroy();
      post.likesCount = Math.max(0, post.likesCount - 1);
      liked = false;
    } else {
      await PostLike.create({ postId: post.id, userId: req.user.id });
      post.likesCount = post.likesCount + 1;
      liked = true;
    }

    await post.save();

    res.json({
      success: true,
      liked,
      likesCount: post.likesCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const commentPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Komentar tidak boleh kosong.' });
    }

    const post = await Post.findByPk(id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Postingan tidak ditemukan.' });
    }

    const comment = await PostComment.create({
      postId: post.id,
      userId: req.user.id,
      content: content.trim(),
    });

    post.commentsCount = post.commentsCount + 1;
    await post.save();

    const fullComment = await PostComment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'avatar', 'headline', 'role'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Komentar berhasil ditambahkan.',
      comment: fullComment,
      commentsCount: post.commentsCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findByPk(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Postingan tidak ditemukan.' });
    }

    if (req.user.role !== 'superadmin' && post.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak memiliki hak untuk menghapus postingan ini.' });
    }

    await post.destroy();

    res.json({
      success: true,
      message: 'Postingan berhasil dihapus.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPosts,
  createPost,
  likePost,
  commentPost,
  deletePost,
};

