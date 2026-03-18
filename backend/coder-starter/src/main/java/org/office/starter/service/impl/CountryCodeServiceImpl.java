package org.office.starter.service.impl;

import org.office.starter.dto.CountryCodeResponse;
import org.office.starter.entity.CountryCode;
import org.office.starter.repository.CountryCodeRepository;
import org.office.starter.service.CountryCodeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 国家代码服务实现类
 */
@Service
public class CountryCodeServiceImpl implements CountryCodeService {

    private final CountryCodeRepository countryCodeRepository;

    public CountryCodeServiceImpl(CountryCodeRepository countryCodeRepository) {
        this.countryCodeRepository = countryCodeRepository;
    }

    @Override
    public List<CountryCodeResponse> getAllEnabledCountryCodes() {
        List<CountryCode> countryCodes = countryCodeRepository.findByEnabledTrueOrderBySortOrderAsc();
        return countryCodes.stream()
                .map(cc -> new CountryCodeResponse(cc.getCode(), cc.getNameCn(), cc.getNameEn(), cc.getPhonePattern()))
                .collect(Collectors.toList());
    }

    @Override
    public CountryCodeResponse getByCode(String code) {
        String normalizedCode = code.startsWith("+") ? code : "+" + code;
        return countryCodeRepository.findByCode(normalizedCode)
                .map(cc -> new CountryCodeResponse(cc.getCode(), cc.getNameCn(), cc.getNameEn(), cc.getPhonePattern()))
                .orElse(null);
    }

    @Override
    @Transactional
    public void initCountryCodes() {
        // 全球国家代码完整列表（按地区分类，中国优先）
        CountryCode[] countryCodes = {
                // ========== 中国及港澳台（优先） ==========
                new CountryCode("+86", "中国", "China", "^1[3-9]\\d{9}$", 1),
                new CountryCode("+852", "香港", "Hong Kong", "^[569]\\d{7}$", 2),
                new CountryCode("+853", "澳门", "Macau", "^6\\d{7}$", 3),
                new CountryCode("+886", "台湾", "Taiwan", "^9\\d{8}$", 4),

                // ========== 亚洲 ==========
                new CountryCode("+81", "日本", "Japan", "^[789]0\\d{8}$", 10),
                new CountryCode("+82", "韩国", "South Korea", "^1[0-9]\\d{7,8}$", 11),
                new CountryCode("+65", "新加坡", "Singapore", "^[689]\\d{7}$", 12),
                new CountryCode("+60", "马来西亚", "Malaysia", "^1[0-9]\\d{7,8}$", 13),
                new CountryCode("+66", "泰国", "Thailand", "^[689]\\d{8}$", 14),
                new CountryCode("+84", "越南", "Vietnam", "^[3-9]\\d{8,9}$", 15),
                new CountryCode("+62", "印度尼西亚", "Indonesia", "^8[1-9]\\d{7,9}$", 16),
                new CountryCode("+63", "菲律宾", "Philippines", "^9\\d{9}$", 17),
                new CountryCode("+91", "印度", "India", "^[6-9]\\d{9}$", 18),
                new CountryCode("+92", "巴基斯坦", "Pakistan", "^3\\d{9}$", 19),
                new CountryCode("+880", "孟加拉国", "Bangladesh", "^1[3-9]\\d{8}$", 20),
                new CountryCode("+94", "斯里兰卡", "Sri Lanka", "^7\\d{8}$", 21),
                new CountryCode("+95", "缅甸", "Myanmar", "^9\\d{8,9}$", 22),
                new CountryCode("+855", "柬埔寨", "Cambodia", "^[1-9]\\d{7,8}$", 23),
                new CountryCode("+856", "老挝", "Laos", "^2[0-9]\\d{7,8}$", 24),
                new CountryCode("+673", "文莱", "Brunei", "^[78]\\d{6,7}$", 25),
                new CountryCode("+977", "尼泊尔", "Nepal", "^9\\d{8}$", 26),
                new CountryCode("+975", "不丹", "Bhutan", "^[17]\\d{7}$", 27),
                new CountryCode("+880", "马尔代夫", "Maldives", "^7\\d{6}$", 28),
                new CountryCode("+93", "阿富汗", "Afghanistan", "^7\\d{8}$", 29),
                new CountryCode("+998", "乌兹别克斯坦", "Uzbekistan", "^[679]\\d{8}$", 30),
                new CountryCode("+7", "哈萨克斯坦", "Kazakhstan", "^7\\d{9}$", 31),
                new CountryCode("+996", "吉尔吉斯斯坦", "Kyrgyzstan", "^[5-7]\\d{8}$", 32),
                new CountryCode("+992", "塔吉克斯坦", "Tajikistan", "^9\\d{8}$", 33),
                new CountryCode("+993", "土库曼斯坦", "Turkmenistan", "^6\\d{7}$", 34),
                new CountryCode("+7", "俄罗斯", "Russia", "^9\\d{9}$", 35),
                new CountryCode("+90", "土耳其", "Turkey", "^5\\d{9}$", 36),
                new CountryCode("+961", "黎巴嫩", "Lebanon", "^[37]\\d{7}$", 37),
                new CountryCode("+962", "约旦", "Jordan", "^7[789]\\d{7}$", 38),
                new CountryCode("+963", "叙利亚", "Syria", "^9\\d{8}$", 39),
                new CountryCode("+964", "伊拉克", "Iraq", "^7[3-9]\\d{8}$", 40),
                new CountryCode("+965", "科威特", "Kuwait", "^[569]\\d{7}$", 41),
                new CountryCode("+966", "沙特阿拉伯", "Saudi Arabia", "^5[0-9]{8}$", 42),
                new CountryCode("+967", "也门", "Yemen", "^7\\d{8}$", 43),
                new CountryCode("+968", "阿曼", "Oman", "^9\\d{8}$", 44),
                new CountryCode("+970", "巴勒斯坦", "Palestine", "^5[0-9]{8}$", 45),
                new CountryCode("+971", "阿联酋", "UAE", "^5[0-9]{8}$", 46),
                new CountryCode("+972", "以色列", "Israel", "^5[0-9]{8}$", 47),
                new CountryCode("+973", "巴林", "Bahrain", "^3\\d{7}$", 48),
                new CountryCode("+974", "卡塔尔", "Qatar", "^[3-7]\\d{7}$", 49),
                new CountryCode("+976", "蒙古", "Mongolia", "^[5-9]\\d{7}$", 50),
                new CountryCode("+98", "伊朗", "Iran", "^9\\d{9}$", 51),

                // ========== 欧洲 ==========
                new CountryCode("+44", "英国", "United Kingdom", "^7\\d{9}$", 100),
                new CountryCode("+33", "法国", "France", "^[67]\\d{8}$", 101),
                new CountryCode("+49", "德国", "Germany", "^1[5-7]\\d{8,9}$", 102),
                new CountryCode("+39", "意大利", "Italy", "^3\\d{9}$", 103),
                new CountryCode("+34", "西班牙", "Spain", "^[67]\\d{8}$", 104),
                new CountryCode("+31", "荷兰", "Netherlands", "^6\\d{8}$", 105),
                new CountryCode("+32", "比利时", "Belgium", "^4\\d{8}$", 106),
                new CountryCode("+41", "瑞士", "Switzerland", "^7[6-9]\\d{7}$", 107),
                new CountryCode("+43", "奥地利", "Austria", "^6[64]\\d{7}$", 108),
                new CountryCode("+45", "丹麦", "Denmark", "^[2-9]\\d{7,8}$", 109),
                new CountryCode("+46", "瑞典", "Sweden", "^7[0-9]\\d{7}$", 110),
                new CountryCode("+47", "挪威", "Norway", "^[4-9]\\d{7}$", 111),
                new CountryCode("+358", "芬兰", "Finland", "^[4-9]\\d{7,9}$", 112),
                new CountryCode("+48", "波兰", "Poland", "^[5-9]\\d{8}$", 113),
                new CountryCode("+420", "捷克", "Czech Republic", "^[6-9]\\d{8}$", 114),
                new CountryCode("+421", "斯洛伐克", "Slovakia", "^9\\d{8}$", 115),
                new CountryCode("+36", "匈牙利", "Hungary", "^[2-9]\\d{8}$", 116),
                new CountryCode("+40", "罗马尼亚", "Romania", "^7\\d{8}$", 117),
                new CountryCode("+359", "保加利亚", "Bulgaria", "^[789]\\d{8}$", 118),
                new CountryCode("+385", "克罗地亚", "Croatia", "^9\\d{8}$", 119),
                new CountryCode("+386", "斯洛文尼亚", "Slovenia", "^[4-9]\\d{7}$", 120),
                new CountryCode("+387", "波黑", "Bosnia and Herzegovina", "^6\\d{7,8}$", 121),
                new CountryCode("+381", "塞尔维亚", "Serbia", "^6\\d{7,8}$", 122),
                new CountryCode("+382", "黑山", "Montenegro", "^6\\d{7,8}$", 123),
                new CountryCode("+383", "科索沃", "Kosovo", "^4[4-9]\\d{6}$", 124),
                new CountryCode("+389", "北马其顿", "North Macedonia", "^7\\d{7,8}$", 125),
                new CountryCode("+30", "希腊", "Greece", "^6\\d{9}$", 126),
                new CountryCode("+351", "葡萄牙", "Portugal", "^9\\d{8}$", 127),
                new CountryCode("+353", "爱尔兰", "Ireland", "^8[5-9]\\d{7}$", 128),
                new CountryCode("+354", "冰岛", "Iceland", "^[6-9]\\d{6}$", 129),
                new CountryCode("+370", "立陶宛", "Lithuania", "^6\\d{7}$", 130),
                new CountryCode("+371", "拉脱维亚", "Latvia", "^2\\d{7}$", 131),
                new CountryCode("+372", "爱沙尼亚", "Estonia", "^[5-9]\\d{7}$", 132),
                new CountryCode("+375", "白俄罗斯", "Belarus", "^[2-9]\\d{8}$", 133),
                new CountryCode("+380", "乌克兰", "Ukraine", "^[3-9]\\d{8}$", 134),
                new CountryCode("+373", "摩尔多瓦", "Moldova", "^[67]\\d{7}$", 135),
                new CountryCode("+355", "阿尔巴尼亚", "Albania", "^6\\d{8}$", 136),
                new CountryCode("+356", "马耳他", "Malta", "^[79]\\d{7}$", 137),
                new CountryCode("+357", "塞浦路斯", "Cyprus", "^9\\d{7}$", 138),
                new CountryCode("+352", "卢森堡", "Luxembourg", "^6\\d{8}$", 139),
                new CountryCode("+377", "摩纳哥", "Monaco", "^[46]\\d{7,8}$", 140),
                new CountryCode("+378", "圣马力诺", "San Marino", "^[3-9]\\d{8}$", 141),
                new CountryCode("+39", "梵蒂冈", "Vatican", "^3\\d{9}$", 142),
                new CountryCode("+423", "列支敦士登", "Liechtenstein", "^7\\d{7}$", 143),

                // ========== 美洲 ==========
                new CountryCode("+1", "美国", "United States", "^[2-9]\\d{9}$", 200),
                new CountryCode("+1", "加拿大", "Canada", "^[2-9]\\d{9}$", 201),
                new CountryCode("+52", "墨西哥", "Mexico", "^[1-9]\\d{9,10}$", 202),
                new CountryCode("+55", "巴西", "Brazil", "^[1-9][0-9]{10}$", 203),
                new CountryCode("+54", "阿根廷", "Argentina", "^9\\d{10}$", 204),
                new CountryCode("+56", "智利", "Chile", "^9\\d{8}$", 205),
                new CountryCode("+57", "哥伦比亚", "Colombia", "^3\\d{9}$", 206),
                new CountryCode("+51", "秘鲁", "Peru", "^9\\d{8}$", 207),
                new CountryCode("+58", "委内瑞拉", "Venezuela", "^4\\d{9}$", 208),
                new CountryCode("+593", "厄瓜多尔", "Ecuador", "^9\\d{8}$", 209),
                new CountryCode("+595", "巴拉圭", "Paraguay", "^9\\d{8}$", 210),
                new CountryCode("+591", "玻利维亚", "Bolivia", "^7\\d{7,8}$", 211),
                new CountryCode("+598", "乌拉圭", "Uruguay", "^9\\d{7}$", 212),
                new CountryCode("+592", "圭亚那", "Guyana", "^6\\d{6}$", 213),
                new CountryCode("+597", "苏里南", "Suriname", "^[67]\\d{6}$", 214),
                new CountryCode("+594", "法属圭亚那", "French Guiana", "^6\\d{8}$", 215),
                new CountryCode("+506", "哥斯达黎加", "Costa Rica", "^[89]\\d{7}$", 216),
                new CountryCode("+507", "巴拿马", "Panama", "^6\\d{7}$", 217),
                new CountryCode("+502", "危地马拉", "Guatemala", "^[5-9]\\d{7}$", 218),
                new CountryCode("+503", "萨尔瓦多", "El Salvador", "^[67]\\d{7}$", 219),
                new CountryCode("+504", "洪都拉斯", "Honduras", "^[3-9]\\d{7}$", 220),
                new CountryCode("+505", "尼加拉瓜", "Nicaragua", "^[5-8]\\d{7}$", 221),
                new CountryCode("+501", "伯利兹", "Belize", "^6\\d{6}$", 222),
                new CountryCode("+53", "古巴", "Cuba", "^5\\d{7}$", 223),
                new CountryCode("+1", "牙买加", "Jamaica", "^[2-9]\\d{9}$", 224),
                new CountryCode("+1", "海地", "Haiti", "^[2-9]\\d{9}$", 225),
                new CountryCode("+1", "多米尼加", "Dominican Republic", "^[2-9]\\d{9}$", 226),
                new CountryCode("+1", "波多黎各", "Puerto Rico", "^[2-9]\\d{9}$", 227),
                new CountryCode("+1", "特立尼达和多巴哥", "Trinidad and Tobago", "^[2-9]\\d{9}$", 228),
                new CountryCode("+1", "巴哈马", "Bahamas", "^[2-9]\\d{9}$", 229),
                new CountryCode("+1", "巴巴多斯", "Barbados", "^[2-9]\\d{9}$", 230),

                // ========== 非洲 ==========
                new CountryCode("+27", "南非", "South Africa", "^[6-8]\\d{8}$", 300),
                new CountryCode("+20", "埃及", "Egypt", "^1[0-2]\\d{8}$", 301),
                new CountryCode("+234", "尼日利亚", "Nigeria", "^[789]\\d{9}$", 302),
                new CountryCode("+254", "肯尼亚", "Kenya", "^7\\d{8}$", 303),
                new CountryCode("+233", "加纳", "Ghana", "^[2-9]\\d{8}$", 304),
                new CountryCode("+256", "乌干达", "Uganda", "^7\\d{8}$", 305),
                new CountryCode("+255", "坦桑尼亚", "Tanzania", "^[67]\\d{8}$", 306),
                new CountryCode("+251", "埃塞俄比亚", "Ethiopia", "^9\\d{8}$", 307),
                new CountryCode("+212", "摩洛哥", "Morocco", "^[6-9]\\d{8}$", 308),
                new CountryCode("+213", "阿尔及利亚", "Algeria", "^[5-9]\\d{8}$", 309),
                new CountryCode("+216", "突尼斯", "Tunisia", "^[2-9]\\d{7}$", 310),
                new CountryCode("+218", "利比亚", "Libya", "^9\\d{8}$", 311),
                new CountryCode("+249", "苏丹", "Sudan", "^9\\d{8}$", 312),
                new CountryCode("+260", "赞比亚", "Zambia", "^9\\d{8}$", 313),
                new CountryCode("+263", "津巴布韦", "Zimbabwe", "^7\\d{8}$", 314),
                new CountryCode("+265", "马拉维", "Malawi", "^[79]\\d{8}$", 315),
                new CountryCode("+250", "卢旺达", "Rwanda", "^7\\d{8}$", 316),
                new CountryCode("+257", "布隆迪", "Burundi", "^[79]\\d{7}$", 317),
                new CountryCode("+252", "索马里", "Somalia", "^[79]\\d{7}$", 318),
                new CountryCode("+253", "吉布提", "Djibouti", "^7\\d{7}$", 319),
                new CountryCode("+254", "厄立特里亚", "Eritrea", "^7\\d{7}$", 320),
                new CountryCode("+225", "科特迪瓦", "Ivory Coast", "^[07]\\d{8}$", 321),
                new CountryCode("+226", "布基纳法索", "Burkina Faso", "^[67]\\d{7}$", 322),
                new CountryCode("+227", "尼日尔", "Niger", "^[679]\\d{7}$", 323),
                new CountryCode("+228", "多哥", "Togo", "^9\\d{7}$", 324),
                new CountryCode("+229", "贝宁", "Benin", "^[679]\\d{7}$", 325),
                new CountryCode("+221", "塞内加尔", "Senegal", "^7\\d{8}$", 326),
                new CountryCode("+223", "马里", "Mali", "^[679]\\d{7}$", 327),
                new CountryCode("+224", "几内亚", "Guinea", "^[6-9]\\d{7}$", 328),
                new CountryCode("+232", "塞拉利昂", "Sierra Leone", "^[7-9]\\d{7}$", 329),
                new CountryCode("+231", "利比里亚", "Liberia", "^[4-9]\\d{7}$", 330),
                new CountryCode("+238", "佛得角", "Cape Verde", "^[59]\\d{6}$", 331),
                new CountryCode("+239", "圣多美和普林西比", "São Tomé and Príncipe", "^9\\d{6}$", 332),
                new CountryCode("+240", "赤道几内亚", "Equatorial Guinea", "^[2-9]\\d{8}$", 333),
                new CountryCode("+241", "加蓬", "Gabon", "^[06]\\d{7}$", 334),
                new CountryCode("+242", "刚果(布)", "Republic of the Congo", "^[06]\\d{8}$", 335),
                new CountryCode("+243", "刚果(金)", "DR Congo", "^[89]\\d{8}$", 336),
                new CountryCode("+244", "安哥拉", "Angola", "^9\\d{8}$", 337),
                new CountryCode("+245", "几内亚比绍", "Guinea-Bissau", "^[5-9]\\d{6}$", 338),
                new CountryCode("+246", "英属印度洋领地", "British Indian Ocean Territory", "^[2-9]\\d{6}$", 339),
                new CountryCode("+248", "塞舌尔", "Seychelles", "^[2-9]\\d{6}$", 340),
                new CountryCode("+258", "莫桑比克", "Mozambique", "^8[2-9]\\d{7}$", 341),
                new CountryCode("+261", "马达加斯加", "Madagascar", "^[3]\\d{8}$", 342),
                new CountryCode("+264", "纳米比亚", "Namibia", "^[68]\\d{8}$", 343),
                new CountryCode("+266", "莱索托", "Lesotho", "^[5-9]\\d{7}$", 344),
                new CountryCode("+267", "博茨瓦纳", "Botswana", "^7[1-9]\\d{6}$", 345),
                new CountryCode("+268", "斯威士兰", "Eswatini", "^[79]\\d{7}$", 346),
                new CountryCode("+269", "科摩罗", "Comoros", "^[3]\\d{6}$", 347),
                new CountryCode("+290", "圣赫勒拿", "Saint Helena", "^[2-9]\\d{4}$", 348),
                new CountryCode("+291", "厄立特里亚", "Eritrea", "^7\\d{6}$", 349),
                new CountryCode("+297", "阿鲁巴", "Aruba", "^[56]\\d{6}$", 350),
                new CountryCode("+298", "法罗群岛", "Faroe Islands", "^[2-9]\\d{5}$", 351),
                new CountryCode("+299", "格陵兰", "Greenland", "^[2-9]\\d{5}$", 352),

                // ========== 大洋洲 ==========
                new CountryCode("+61", "澳大利亚", "Australia", "^4\\d{8}$", 400),
                new CountryCode("+64", "新西兰", "New Zealand", "^2[0-9]\\d{7,8}$", 401),
                new CountryCode("+679", "斐济", "Fiji", "^[679]\\d{6}$", 402),
                new CountryCode("+676", "汤加", "Tonga", "^[5-9]\\d{5}$", 403),
                new CountryCode("+677", "所罗门群岛", "Solomon Islands", "^[7-9]\\d{6}$", 404),
                new CountryCode("+678", "瓦努阿图", "Vanuatu", "^[5-9]\\d{6}$", 405),
                new CountryCode("+680", "帕劳", "Palau", "^[6-9]\\d{6}$", 406),
                new CountryCode("+681", "瓦利斯和富图纳", "Wallis and Futuna", "^[2-9]\\d{5}$", 407),
                new CountryCode("+682", "库克群岛", "Cook Islands", "^[2-9]\\d{5}$", 408),
                new CountryCode("+683", "纽埃", "Niue", "^[4-9]\\d{4}$", 409),
                new CountryCode("+684", "美属萨摩亚", "American Samoa", "^[2-9]\\d{6}$", 410),
                new CountryCode("+685", "萨摩亚", "Samoa", "^[2-9]\\d{6}$", 411),
                new CountryCode("+686", "基里巴斯", "Kiribati", "^[2-9]\\d{5}$", 412),
                new CountryCode("+687", "新喀里多尼亚", "New Caledonia", "^[2-9]\\d{5}$", 413),
                new CountryCode("+688", "图瓦卢", "Tuvalu", "^[2-9]\\d{5}$", 414),
                new CountryCode("+689", "法属波利尼西亚", "French Polynesia", "^[2-9]\\d{5}$", 415),
                new CountryCode("+691", "密克罗尼西亚", "Micronesia", "^[2-9]\\d{6}$", 416),
                new CountryCode("+692", "马绍尔群岛", "Marshall Islands", "^[2-9]\\d{6}$", 417),
                new CountryCode("+850", "朝鲜", "North Korea", "^[1-9]\\d{7,8}$", 418),
                new CountryCode("+672", "诺福克岛", "Norfolk Island", "^[2-9]\\d{5}$", 419),
                new CountryCode("+674", "瑙鲁", "Nauru", "^[5-9]\\d{5}$", 420),
                new CountryCode("+675", "巴布亚新几内亚", "Papua New Guinea", "^[7]\\d{7}$", 421),

                // ========== 其他地区 ==========
                new CountryCode("+972", "以色列", "Israel", "^5[0-9]{8}$", 500),
                new CountryCode("+961", "黎巴嫩", "Lebanon", "^[37]\\d{7}$", 501),
                new CountryCode("+970", "巴勒斯坦", "Palestine", "^5[0-9]{8}$", 502),
                new CountryCode("+973", "巴林", "Bahrain", "^3\\d{7}$", 503),
                new CountryCode("+974", "卡塔尔", "Qatar", "^[3-7]\\d{7}$", 504),
                new CountryCode("+975", "不丹", "Bhutan", "^[17]\\d{7}$", 505),
                new CountryCode("+976", "蒙古", "Mongolia", "^[5-9]\\d{7}$", 506),
                new CountryCode("+977", "尼泊尔", "Nepal", "^9\\d{8}$", 507),
                new CountryCode("+992", "塔吉克斯坦", "Tajikistan", "^9\\d{8}$", 508),
                new CountryCode("+993", "土库曼斯坦", "Turkmenistan", "^6\\d{7}$", 509),
                new CountryCode("+994", "阿塞拜疆", "Azerbaijan", "^[4-9]\\d{8}$", 510),
                new CountryCode("+995", "格鲁吉亚", "Georgia", "^5\\d{8}$", 511),
                new CountryCode("+996", "吉尔吉斯斯坦", "Kyrgyzstan", "^[5-7]\\d{8}$", 512),
                new CountryCode("+998", "乌兹别克斯坦", "Uzbekistan", "^[679]\\d{8}$", 513),
                new CountryCode("+1242", "巴哈马", "Bahamas", "^[2-9]\\d{9}$", 514),
                new CountryCode("+1246", "巴巴多斯", "Barbados", "^[2-9]\\d{9}$", 515),
                new CountryCode("+1264", "安圭拉", "Anguilla", "^[2-9]\\d{9}$", 516),
                new CountryCode("+1268", "安提瓜和巴布达", "Antigua and Barbuda", "^[2-9]\\d{9}$", 517),
                new CountryCode("+1284", "英属维尔京群岛", "British Virgin Islands", "^[2-9]\\d{9}$", 518),
                new CountryCode("+1340", "美属维尔京群岛", "US Virgin Islands", "^[2-9]\\d{9}$", 519),
                new CountryCode("+1345", "开曼群岛", "Cayman Islands", "^[2-9]\\d{9}$", 520),
                new CountryCode("+1441", "百慕大", "Bermuda", "^[2-9]\\d{9}$", 521),
                new CountryCode("+1473", "格林纳达", "Grenada", "^[2-9]\\d{9}$", 522),
                new CountryCode("+1649", "特克斯和凯科斯群岛", "Turks and Caicos", "^[2-9]\\d{9}$", 523),
                new CountryCode("+1664", "蒙特塞拉特", "Montserrat", "^[2-9]\\d{9}$", 524),
                new CountryCode("+1670", "北马里亚纳群岛", "Northern Mariana Islands", "^[2-9]\\d{9}$", 525),
                new CountryCode("+1671", "关岛", "Guam", "^[2-9]\\d{9}$", 526),
                new CountryCode("+1684", "美属萨摩亚", "American Samoa", "^[2-9]\\d{9}$", 527),
                new CountryCode("+1758", "圣卢西亚", "Saint Lucia", "^[2-9]\\d{9}$", 528),
                new CountryCode("+1767", "多米尼克", "Dominica", "^[2-9]\\d{9}$", 529),
                new CountryCode("+1784", "圣文森特和格林纳丁斯", "Saint Vincent", "^[2-9]\\d{9}$", 530),
                new CountryCode("+1787", "波多黎各", "Puerto Rico", "^[2-9]\\d{9}$", 531),
                new CountryCode("+1809", "多米尼加", "Dominican Republic", "^[2-9]\\d{9}$", 532),
                new CountryCode("+1829", "多米尼加", "Dominican Republic", "^[2-9]\\d{9}$", 533),
                new CountryCode("+1849", "多米尼加", "Dominican Republic", "^[2-9]\\d{9}$", 534),
                new CountryCode("+1868", "特立尼达和多巴哥", "Trinidad and Tobago", "^[2-9]\\d{9}$", 535),
                new CountryCode("+1869", "圣基茨和尼维斯", "Saint Kitts and Nevis", "^[2-9]\\d{9}$", 536),
                new CountryCode("+1876", "牙买加", "Jamaica", "^[2-9]\\d{9}$", 537),
                new CountryCode("+1939", "波多黎各", "Puerto Rico", "^[2-9]\\d{9}$", 538)
        };

        for (CountryCode countryCode : countryCodes) {
            // 检查是否已存在该国家代码，避免重复插入
            if (countryCodeRepository.findByCode(countryCode.getCode()).isEmpty()) {
                countryCodeRepository.save(countryCode);
            }
        }
    }
}

