<h3><?php _e( 'Configure', $text_domain ); ?></h3>
<div id="sbspf_config" style="display: none;">
    <a href="<?php echo $oauth_processor_url . admin_url( 'admin.php?page=' . esc_attr( $slug ) ); ?>" id="sbspf_get_token"><?php echo sby_icon( $slug, 'sbspf_small_svg' ); ?> <?php echo sprintf( __( 'Log in to %s and connect an account', $text_domain ), $social_network ); ?></a>
    <a class="sbspf_not_working" href="https://smashballoon.com/<?php echo esc_attr( $slug ); ?>/token/" target="_blank"><?php _e( "Button not working?", $text_domain ); ?></a>
</div>

<form method="post" action="">
	<?php
	$settings = $this->settings;
	//$have_own_tokens = isset( $settings['have_own_tokens'] ) ? $settings['have_own_tokens'] : 0;
    $have_own_tokens = 'on';
	$api_key = isset( $settings['api_key'] ) ? $settings['api_key'] : '';
	?>
    <input name="<?php echo $this->get_option_name(); ?>[have_own_tokens]" type="hidden" value="0">

    <input style="display: none;" name="<?php echo $this->get_option_name(); ?>[have_own_tokens]" id="sbspf_have_own_tokens" type="checkbox"<?php if ( $have_own_tokens === 'on' ) echo ' checked'; ?>><label for="sbspf_have_own_tokens" style="display: none;"><?php echo sprintf( __( "Or, manually enter my own %s API key", $text_domain ), $social_network ); ?></label>
    <span class="sbspf_tooltip_wrap" style="display: none;">
        <a class="sbspf_tooltip_link" href="JavaScript:void(0);"><?php echo $this->default_tooltip_text(); ?></a>
        <p class="sbspf_tooltip sbspf_more_info"><?php echo __( 'Check this box if you would like to manually enter your own API key. To generate an API key use <a href="https://smashballoon.com/youtube-api-key/" target="_blank" rel="noopener">these instructions.</a>', $text_domain ); ?></p>
    </span>
    <table class="form-table sbspf_own_credentials_wrap" role="presentation">
        <tbody>
        <tr>
            <th scope="row">
                <label for="sby_app_id"><?php _e( "API Key", $text_domain ); ?></label>
            </th>
            <td>
                <input name="<?php echo $this->get_option_name(); ?>[api_key]" id="sby_api_key" type="text" value="<?php echo esc_attr( $api_key ); ?>" size="64" minlength="15" maxlength="200" />
                <p><?php echo __( 'Get started by entering your own YouTube API key. To generate an API key use <a href="https://smashballoon.com/youtube-api-key/" target="_blank" rel="noopener">these instructions.</a>', $text_domain ); ?></p>
            </td>
        </tr>

        </tbody>
    </table>
    <?php $this->hidden_fields_for_tab( 'configure' ); ?>
    <?php //include_once $this->get_path( 'connected-accounts' ); ?>

    <?php foreach ( $this->get_sections( 'configure' ) as $section ) : ?>

	    <?php do_settings_sections( $section['id'] ); // matches the section name ?>
	    <?php if ( $section['save_after'] ) : ?>
            <p class="submit"><input class="button-primary" type="submit" name="save" value="<?php esc_attr_e( 'Save Changes' ); ?>" /></p>
	    <?php endif; ?>
        <hr>
    <?php endforeach; ?>
</form>