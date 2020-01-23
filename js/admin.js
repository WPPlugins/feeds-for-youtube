(function($){
    function SbspfAdmin(plugin) {
        this.plugin = plugin;
        this.accesstokenSplitter = 'access_token=';
    }

    SbspfAdmin.prototype = {
        init: function() {
            var self = this,
                id = '#'+this.plugin,
                cla = '.'+this.plugin;
            this.addAccessTokenListener();
            $('.'+this.plugin +'_connected_accounts_wrap .'+this.plugin +'_connected_account').each(function() {
                self.initClickRemove($(this));
                self.initInfoToggle($('.'+self.plugin +'_connected_accounts_wrap').last());
            });

            self.initAppCredToggle();

            self.initWidthResponsiveToggle();
            self.initActionButtons();

            this.addManualAccessTokenListener();

            $(id + '_search_submit').click(function(event) {
                event.preventDefault();

                var submitData = {
                    'term' : $(id + '_channel_search').val(),
                    'action' : self.plugin + '_account_search',
                    'sbspf_nonce' : sbspf.nonce
                };
                var onSuccess = function (data) {
                    if (data.trim().indexOf('{') === 0) {
                        var returnObj = JSON.parse(data.trim());

                        var html = '';
                        $.each(returnObj.items,function(index,value){
                        });
                    }
                };
                sbAjax(submitData,onSuccess);
            });

            // color picker
            var $ctfColorpicker = $(cla+'_colorpicker');

            if($ctfColorpicker.length > 0){
                $ctfColorpicker.wpColorPicker();
            }

            // shortcode tooltips
            var $adminLabel = $(id +'_admin label');

            $adminLabel.click(function(){
                var $shortcode = $(this).siblings(cla + '_shortcode');
                if($shortcode.is(':visible')){
                    $shortcode.hide();
                } else {
                    $shortcode.show();
                }
            });
            $adminLabel.hover(function(){
                if($(this).siblings(cla + '_shortcode').length && ! $(this).find(cla + '_shortcode_symbol').length){
                    $(this).append('<code class="'+self.plugin+'_shortcode_symbol">[]</code>');
                }
            }, function(){
                $(this).find(cla + '_shortcode_symbol').remove();
            });
            $(cla + '_shortcode').hide();

            //Scroll to hash for quick links
            $(id + '_admin a').click(function() {
                if(location.pathname.replace(/^\//,'') == this.pathname.replace(/^\//,'') && location.hostname == this.hostname) {
                    var target = $(this.hash);
                    target = target.length ? target : this.hash.slice(1);
                    if(target.length) {
                        $('html,body').animate({
                            scrollTop: target.offset().top
                        }, 500);
                        return false;
                    }
                }
            });

            //Caching options
            if( $(id+'_caching_type_page').is(':checked') ) {
                $(cla+'-caching-cron-options').hide();
                $(cla+'-caching-page-options').show();
            } else {
                $(cla+'-caching-page-options').hide();
                $(cla+'-caching-cron-options').show();
            }

            $('.'+self.plugin+'_caching_type_input').change(function() {
                if (this.value == 'page') {
                    $(cla+'-caching-cron-options').slideUp();
                    $(cla+'-caching-page-options').slideDown();
                }
                else if (this.value == 'background') {
                    $(cla+'-caching-page-options').slideUp();
                    $(cla+'-caching-cron-options').slideDown();
                }
            });

            //Should we show the caching time settings?
            var sbspf_cache_cron_interval = $(id+'_cache_cron_interval').val(),
                $sbspf_caching_time_settings = $(id+'-caching-time-settings');

            //Should we show anything initially?
            if(sbspf_cache_cron_interval == '30mins' || sbspf_cache_cron_interval == '1hour') $sbspf_caching_time_settings.hide();

            $(id+'_cache_cron_interval').change(function(){
                sbspf_cache_cron_interval = $(id+'_cache_cron_interval').val();

                if(sbspf_cache_cron_interval == '30mins' || sbspf_cache_cron_interval == '1hour'){
                    $sbspf_caching_time_settings.hide();
                } else {
                    $sbspf_caching_time_settings.show();
                }
            });
            sbspf_cache_cron_interval = $(id+'_cache_cron_interval').val();

            if(sbspf_cache_cron_interval == '30mins' || sbspf_cache_cron_interval == '1hour'){
                $sbspf_caching_time_settings.hide();
            } else {
                $sbspf_caching_time_settings.show();
            }

            self.updateLayoutOptionsDisplay();
            $(cla + '_layout_type').change(function() {
                self.updateLayoutOptionsDisplay()
            });

            // tooltips
            $(id +'_admin '+ cla + '_tooltip_link').click(function(){
                $(this).closest('tr, h3, '+ cla + '_tooltip_wrap').find(cla + '_tooltip').slideToggle();
            });

            $(id +'_admin '+ cla + '_type_tooltip_link').click(function(){
                $(this).closest(cla + '_row').find(cla + '_tooltip').slideToggle();
            });

            //Mobile width
            var $feedWidth = $(id+'_admin '+id+'_settings_width'),
                $widthUnit = $(id+'_admin '+id+'_settings_width_unit');
            if ($feedWidth.length) {
                $feedWidth.change(function(){
                    self.updateFeedWidthDisplay();
                });
                $widthUnit.change(function(){
                    self.updateFeedWidthDisplay();
                });
                self.updateFeedWidthDisplay();
            }
        },
        addAccessTokenListener: function() {
            var self = this;
            if (window.location.hash.length > 5 && window.location.hash.indexOf(this.accesstokenSplitter) > -1) {
                var accessToken = window.location.hash.split(this.accesstokenSplitter);
                // clear access token from hash
                window.location.hash = '';
                var submitData = {
                    'access_token' : accessToken[1],
                    'action' : this.plugin + '_process_access_token',
                    'sbspf_nonce' : sbspf.nonce
                };
                var onSuccess = function (data) {
                    if (data.trim().indexOf('{') === 0) {
                        var returnObj = JSON.parse(data.trim());
                        $('.'+self.plugin +'_connected_accounts_wrap').prepend(returnObj.html);
                        self.initClickRemove($('.'+self.plugin +'_connected_accounts_wrap').last());
                        self.initInfoToggle($('.'+self.plugin +'_connected_accounts_wrap').last());
                    }
                };
                sbAjax(submitData,onSuccess);
            }
        },
        initClickRemove: function(el) {
            var self = this;
            el.find('.'+this.plugin +'_delete_account').click(function() {
                if (!$(this).closest('.'+self.plugin +'_connected_accounts_wrap').hasClass(self.plugin +'-waiting')) {
                    $(this).closest('.'+self.plugin +'_connected_accounts_wrap').addClass(self.plugin +'-waiting');
                    var $connectedAccount = $(this).closest('.'+self.plugin +'_connected_account'),
                        accountID = $connectedAccount.attr('data-userid');

                    if (window.confirm("Delete this connected account?")) {
                        $('#'+self.plugin +'_user_feed_id_' + accountID).remove();
                        $('#'+self.plugin +'_connected_account_' + accountID).append('<div class="spinner" style="margin-top: -10px;visibility: visible;top: 50%;position: absolute;right: 50%;"></div>').find('.'+self.plugin +'_ca_info').css('opacity','.5');

                        var submitData = {
                            'account_id' : accountID,
                            'action' : self.getAction( 'ca_after_remove_clicked' ),
                            'sbspf_nonce' : sbspf.nonce
                        };
                        var onSuccess = function (data) {
                            if (data.trim().indexOf('{') === 0) {
                                var returnObj = JSON.parse(data.trim());
                                $('.'+self.plugin +'-waiting').removeClass(self.plugin +'-waiting');
                                $connectedAccount.fadeOut(300, function() { $(this).remove(); });
                                self.afterConnectedAccountRemoved(accountID);
                            }
                        };
                        sbAjax(submitData,onSuccess);
                    } else {
                        $('.'+self.plugin +'-waiting').removeClass(self.plugin +'-waiting');
                    }
                }

            });
        },
        initInfoToggle: function(el) {
            var self = this;
            el.find('.'+self.plugin +'_ca_show_token').off().click(function() {
                $(this).closest('.'+self.plugin +'_ca_info').find('.'+self.plugin +'_ca_accesstoken').slideToggle(200);
            });

            el.find('.'+self.plugin +'_ca_token_shortcode').off().click(function() {
                $(this).closest('.'+self.plugin +'_ca_info').find('.'+self.plugin +'_ca_shortcode').slideToggle(200);
            });
        },
        initAppCredToggle: function() {
            var self = this;
            $('#'+self.plugin +'_have_own_tokens').click(function() {
                if ($(this).is(':checked')) {
                    $(this).closest('form').find('.'+self.plugin +'_own_credentials_wrap').slideDown();
                } else {
                    $(this).closest('form').find('.'+self.plugin +'_own_credentials_wrap').slideUp();
                }
            });

            if ($('#'+self.plugin +'_have_own_tokens').is(':checked')) {
                $('#'+self.plugin +'_have_own_tokens').closest('form').find('.'+self.plugin +'_own_credentials_wrap').slideDown();
            } else {
                $('#'+self.plugin +'_have_own_tokens').closest('form').find('.'+self.plugin +'_own_credentials_wrap').slideUp();
            }
        },
        initWidthResponsiveToggle: function() {
            //Mobile width
            var feedWidth = $('#sby_settings_width').length ? $('#sby_settings_width').val() : '100',
                widthUnit = $('#sby_settings_widthunit').length ? $('#sby_settings_widthunit').val() : '%',
                $widthOptions = $('#sbspf_width_options');

            if ($('#sby_settings_widthunit').length) {

                //Show initially if a width is set
                if (feedWidth !== '100' && widthUnit === '%') {
                    $widthOptions.slideDown();
                } else {
                    $widthOptions.slideUp();
                }

                $('#sby_settings_width_unit, #sby_settings_width').change(function(){
                    feedWidth = $('#sby_settings_width').length ? $('#sby_settings_width').val() : '100';
                    widthUnit = $('#sby_settings_widthunit').length ? $('#sby_settings_widthunit').val() : '%';

                    if (feedWidth !== '100' && widthUnit === '%') {
                        $widthOptions.slideDown();
                    } else {
                        $widthOptions.slideUp();
                    }

                });

            }
        },
        initActionButtons: function() {
            $('#sbspf_admin .sbspf-button-action').each(function(){
                $(this).click(function() {
                    event.preventDefault();
                    $(this).next('.sbspf_success').remove();

                    var doAction = typeof $(this).attr('data-sby-action') !== 'undefined' ? $(this).attr('data-sby-action') : '',
                        confirmMessage = typeof $(this).attr('data-sby-confirm') !== 'undefined' ? $(this).attr('data-sby-confirm') : false,
                        $targetWaitingEl = typeof $(this).attr('data-sby-waiter') !== 'undefined' ? $($(this).attr('data-sby-waiter')) : $(this),
                        $self = $(this);
                    if (!confirmMessage || window.confirm(confirmMessage)) {
                        $(this).attr('disabled',true);
                        $targetWaitingEl.after('<div class="spinner sbspf_spinner" style="display:inline-block;visibility: visible;"></div>');

                        var submitData = {
                            'action' : doAction,
                            'sbspf_nonce' : sbspf.nonce
                        };
                        var onSuccess = function (data) {
                            $self.removeAttr('disabled');
                            $targetWaitingEl.next('.spinner').fadeOut('slow',function(){
                                $targetWaitingEl.after('<span class="sbspf_success"><svg aria-hidden="true" focusable="false" data-prefix="fas" data-icon="check-circle" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="svg-inline--fa fa-check-circle fa-w-16"><path fill="currentColor" d="M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.249-16.379-6.249-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.249 16.379 6.249 22.628.001z" class=""></path></svg></span>');
                            });

                            if (data.trim().indexOf('{') === 0) {
                                var returnObj = JSON.parse(data.trim());
                                console.log(returnObj);

                            }
                        };
                        sbAjax(submitData,onSuccess);
                    } else {
                        $('.'+self.plugin +'-waiting').removeClass(self.plugin +'-waiting');
                    }
                    console.log($(this).attr('data-sby-action'),$(this).attr('data-sby-confirm'));
                });
            });
        },
        getAction(action) {
            return self.plugin + '_' + action
        },
        addManualAccessTokenListener: function() {
            var self = this,
                id = '#'+this.plugin,
                cla = '.'+this.plugin;

            $(cla+'_manually_connect_wrap').hide();
            $(cla+'_manually_connect').click(function(event) {
                event.preventDefault();
                if ( $(cla+'_manually_connect_wrap').is(':visible') ) {
                    $(cla+'_manually_connect_wrap').slideUp(200);
                } else {
                    $(cla+'_manually_connect_wrap').slideDown(200);
                    $(id+'_manual_at').focus();
                }
            });

            $(id+'_manual_submit').click(function(event) {
                event.preventDefault();
                var $self = $(this);
                var accessToken = $(id+'_manual_at').val(),
                    error = false;

                if (accessToken.length < 15) {
                    if (!$(cla+'_manually_connect_wrap').find(cla+'_user_id_error').length) {
                        $(cla+'_manually_connect_wrap').show().prepend('<div class="'+self.plugin+'_user_id_error" style="display:block;">Please enter a valid access token</div>');
                    }
                } else if (! error) {
                    $(this).attr('disabled',true);
                    $(this).closest(cla+'_manually_connect_wrap').fadeOut();
                    $(cla+'_connected_accounts_wrap').fadeTo("slow" , 0.5).find(cla+'_user_id_error').remove();

                    var submitData = {
                        'access_token' : accessToken,
                        'action' : self.plugin + '_process_access_token',
                        'sbspf_nonce' : sbspf.nonce
                    };
                    var onSuccess = function (data) {
                        $(cla+'_connected_accounts_wrap').fadeTo("slow" , 1);
                        $self.removeAttr('disabled');
                        var returnObj = JSON.parse(data.trim());
                        $('.'+self.plugin +'_connected_accounts_wrap').prepend(returnObj.html);
                        self.initClickRemove($('.'+self.plugin +'_connected_accounts_wrap').last());
                        self.initInfoToggle($('.'+self.plugin +'_connected_accounts_wrap').last());
                    };
                    sbAjax(submitData,onSuccess);
                }

            });
        },
        afterConnectedAccountRemoved: function(accountID) {

        },
        updateLayoutOptionsDisplay: function() {
            self = this;
            setTimeout(function(){
                $('.'+self.plugin+'_layout_settings').hide();
                $('.'+self.plugin+'_layout_settings.'+self.plugin+'_layout_type_'+$('.'+self.plugin+'_layout_type:checked').val()).show();
            }, 1);
        },
        updateFeedWidthDisplay: function() {
            self = this;
            var sbspfFeedWidth = $('#'+self.plugin+'_admin '+'#'+self.plugin+'_settings_width').val(),
                sbspfWidthUnit = $('#'+self.plugin+'_admin '+'#'+self.plugin+'_settings_width_unit').val(),
                $sbspfWidthOptions = $('#'+self.plugin+'_admin '+'#'+self.plugin+'_width_options');

            if( sbspfFeedWidth.length < 2 || (sbspfFeedWidth == '100' && sbspfWidthUnit == '%') ) {
                $sbspfWidthOptions.slideUp();
            } else {
                $sbspfWidthOptions.slideDown();
            }
        },
        encodeHTML: function(raw) {
            // make sure passed variable is defined
            if (typeof raw === 'undefined') {
                return '';
            }
            // replace greater than and less than symbols with html entity to disallow html in comments
            var encoded = raw.replace(/(>)/g,'&gt;'),
                encoded = encoded.replace(/(<)/g,'&lt;');
            encoded = encoded.replace(/(&lt;br\/&gt;)/g,'<br>');
            encoded = encoded.replace(/(&lt;br&gt;)/g,'<br>');

            return encoded;
        },
    };

    window.sbspf_admin_init = function() {
        var plugin = typeof $('.sbspf-admin').attr('data-sb-plugin') !== 'undefined' ? $('.sbspf-admin').attr('data-sb-plugin') : 'sbspf';
        window.sb = new SbspfAdmin(plugin);
        window.sb.init();
    };

    function sbAjax(submitData,onSuccess) {
        $.ajax({
            url: sbspf.ajaxUrl,
            type: 'post',
            data: submitData,
            success: onSuccess
        });
    }

    function SbYoutubeAdmin(plugin) {
        SbspfAdmin.call(this, plugin);

        this.addAccessTokenListener = function () {
            var self = this;
            if (window.location.hash.length > 5 && window.location.hash.indexOf(this.accesstokenSplitter) > -1) {
                var accessToken = window.location.hash.split(this.accesstokenSplitter);
                // clear access token from hash
                window.location.hash = '';
                var submitData = {
                    'access_token' : accessToken[1],
                    'action' : 'sby_process_access_token',
                    'sbspf_nonce' : sbspf.nonce
                };
                var onSuccess = function (data) {
                    if (data.trim().indexOf('{') === 0) {
                        var returnObj = JSON.parse(data.trim());
                        $('.'+self.plugin +'_connected_accounts_wrap').prepend(returnObj.html);
                        self.initClickRemove($('.'+self.plugin +'_connected_accounts_wrap').last());
                        self.initInfoToggle($('.'+self.plugin +'_connected_accounts_wrap').last());
                    }
                };
                sbAjax(submitData,onSuccess);
            }
        };

        this.addManualAccessTokenListener = function() {
            var self = this,
                id = '#'+this.plugin,
                cla = '.'+this.plugin;

            $(cla+'_manually_connect_wrap').hide();
            $(cla+'_manually_connect').click(function(event) {
                event.preventDefault();
                if ( $(cla+'_manually_connect_wrap').is(':visible') ) {
                    $(cla+'_manually_connect_wrap').slideUp(200);
                } else {
                    $(cla+'_manually_connect_wrap').slideDown(200);
                    $(id+'_manual_at').focus();
                }
            });

            $(id+'_manual_submit').click(function(event) {
                event.preventDefault();
                var $self = $(this);
                var accessToken = $(id+'_manual_at').val(),
                    refreshToken = $(id+'_manual_rt').val(),
                    error = false;

                if (accessToken.length < 15) {
                    if (!$(cla+'_manually_connect_wrap').find(cla+'_user_id_error').length) {
                        $(cla+'_manually_connect_wrap').show().prepend('<div class="'+self.plugin+'_user_id_error" style="display:block;">Please enter a valid access token</div>');
                    }
                } else if (! error) {
                    $(this).attr('disabled',true);
                    $(this).closest(cla+'_manually_connect_wrap').fadeOut();
                    $(cla+'_connected_accounts_wrap').fadeTo("slow" , 0.5).find(cla+'_user_id_error').remove();

                    var submitData = {
                        'sby_access_token' : accessToken,
                        'sby_refresh_token' : refreshToken,
                        'action' : 'sby_process_access_token',
                        'sbspf_nonce' : sbspf.nonce
                    };
                    var onSuccess = function (data) {
                        $(cla+'_connected_accounts_wrap').fadeTo("slow" , 1);
                        $self.removeAttr('disabled');
                        if (data.trim().indexOf('{') === 0) {
                            var returnObj = JSON.parse(data.trim());
                            if (typeof returnObj.error === 'undefined') {
                                if (!$('#sbspf_connected_account_'+returnObj.account_id).length) {
                                    $('.'+self.plugin +'_connected_accounts_wrap').prepend(returnObj.html);
                                    self.initClickRemove($('.'+self.plugin +'_connected_accounts_wrap').last());
                                    self.initInfoToggle($('.'+self.plugin +'_connected_accounts_wrap').last());
                                    console.log('added');
                                } else {
                                    $('#sbspf_connected_account_'+returnObj.account_id).replaceWith(returnObj.html);
                                    self.initClickRemove($('#sbspf_connected_account_'+returnObj.account_id));
                                    self.initInfoToggle($('#sbspf_connected_account_'+returnObj.account_id));
                                    console.log('updated');
                                }
                            } else {
                                alert(returnObj.error);
                            }
                        }

                    };
                    sbAjax(submitData,onSuccess);
                }

            });
        };
        this.getAction = function(action) {
            return 'sby_' + action;
        };

    }

    SbYoutubeAdmin.prototype = Object.create(SbspfAdmin.prototype);


    window.sby_admin_init = function() {
        var plugin = typeof $('.sbspf-admin').attr('data-sb-plugin') !== 'undefined' ? $('.sbspf-admin').attr('data-sb-plugin') : 'sbspf';
        window.sb = new SbYoutubeAdmin(plugin);
        window.sb.init();
    };

})(jQuery);

jQuery(document).ready(function($) {
    sby_admin_init();
});