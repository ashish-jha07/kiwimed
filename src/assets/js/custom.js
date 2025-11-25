// Owl banner slider


$('.video_slider').owlCarousel({
  loop: true,
  margin: 0,
  nav: true,
  navText: ['<img src="images/leftarrow.png" alt=""/>', '<img src="images/rightarrow.png" alt=""/>'],
  autoplay: false,
  video: true,

  dots: false,
  touchDrag: false,
  mouseDrag: true,
  responsive: {
    0: {
      items: 1
    },
    600: {
      items: 1
    },
    1000: {
      items: 1
    }

  },
  onTranslate: function () {
    $('.owl-item').find('video').each(function () {
      this.pause();
      $(".video_button").css('visibility', 'visible');
      $(".vid_img").css('visibility', 'visible');
    });
  }

})



// Menu Toggle
$(".toogle_btn").click(function () {
  $(".menu nav").slideToggle("fast")
  $("body").toggleClass("overlay")
});


$('.video_button').click(function () {
  var video = $(this).closest('.video_box').find('video')[0];
  video.play();
  $(".vid_img").css('visibility', 'hidden');
  $(this).css('visibility', 'hidden');
  return false;
});



$(function () {
  $('[data-toggle="tooltip"]').tooltip();

  $('input[type="number"]').niceNumber();

  $(document).off('click', '#menu-toggle')
    .on('click', '#menu-toggle', function (e) {
      e.preventDefault();
      $("#sidebar-wrapper").toggleClass("toggled");
      $("body").toggleClass("intro");
    });

  $(document).off('click', '.page_nav li a')
    .on('click', '.page_nav li a', function () {
      $('.page_nav .sub-menu').removeClass('show');
      if (!$(this).hasClass('collapsed')) {
        $(this).find('.forword-icon').removeClass('fa-angle-right');
        $(this).find('.forword-icon').addClass('fa-angle-down');
      }
      else {
        $(this).find('.forword-icon').addClass('fa-angle-right');
        $(this).find('.forword-icon').removeClass('fa-angle-down');
      }
    })
})

$('.date').datepicker({
  //multidate: true,
  format: 'dd-mm-yyyy'
});



$(document).ready(function () {
  $('input.timepicker').timepicker({});
});


