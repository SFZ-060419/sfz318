/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 首页脚本：canvas 粒子连线背景动画（纯原生实现）
 */
(function () {
  'use strict';

  var sfz_canvas = document.getElementById('sfz_canvas_bg');
  var sfz_ctx = sfz_canvas.getContext('2d');

  var sfz_particles = [];
  var sfz_mouse = { x: null, y: null };
  var sfz_particle_count = 90;
  var sfz_link_distance = 140;

  // 调整画布尺寸
  function sfz_resize() {
    sfz_canvas.width = window.innerWidth;
    sfz_canvas.height = window.innerHeight;
  }

  // 初始化粒子
  function sfz_init_particles() {
    sfz_particles = [];
    var count = Math.min(sfz_particle_count, Math.floor(window.innerWidth / 14));
    for (var i = 0; i < count; i++) {
      sfz_particles.push({
        x: Math.random() * sfz_canvas.width,
        y: Math.random() * sfz_canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 1.8 + 0.8
      });
    }
  }

  // 绘制一帧
  function sfz_draw() {
    sfz_ctx.clearRect(0, 0, sfz_canvas.width, sfz_canvas.height);

    for (var i = 0; i < sfz_particles.length; i++) {
      var p = sfz_particles[i];

      // 移动
      p.x += p.vx;
      p.y += p.vy;

      // 边界反弹
      if (p.x < 0 || p.x > sfz_canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > sfz_canvas.height) p.vy *= -1;

      // 鼠标轻微吸引
      if (sfz_mouse.x !== null) {
        var dx = sfz_mouse.x - p.x;
        var dy = sfz_mouse.y - p.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180 && dist > 0.001) {
          p.x += dx / dist * 0.25;
          p.y += dy / dist * 0.25;
        }
      }

      // 绘制粒子
      sfz_ctx.beginPath();
      sfz_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sfz_ctx.fillStyle = 'rgba(140, 170, 255, 0.85)';
      sfz_ctx.fill();

      // 连线
      for (var j = i + 1; j < sfz_particles.length; j++) {
        var q = sfz_particles[j];
        var ddx = p.x - q.x;
        var ddy = p.y - q.y;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < sfz_link_distance * sfz_link_distance) {
          var alpha = 1 - Math.sqrt(d2) / sfz_link_distance;
          sfz_ctx.beginPath();
          sfz_ctx.moveTo(p.x, p.y);
          sfz_ctx.lineTo(q.x, q.y);
          sfz_ctx.strokeStyle = 'rgba(110, 168, 255, ' + (alpha * 0.35).toFixed(3) + ')';
          sfz_ctx.lineWidth = 1;
          sfz_ctx.stroke();
        }
      }
    }

    requestAnimationFrame(sfz_draw);
  }

  // 事件监听
  window.addEventListener('resize', function () {
    sfz_resize();
    sfz_init_particles();
  });

  window.addEventListener('mousemove', function (e) {
    sfz_mouse.x = e.clientX;
    sfz_mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', function () {
    sfz_mouse.x = null;
    sfz_mouse.y = null;
  });

  // 启动
  sfz_resize();
  sfz_init_particles();
  sfz_draw();
})();
